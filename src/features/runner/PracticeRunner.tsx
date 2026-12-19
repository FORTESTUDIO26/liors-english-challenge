import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Eye, Lightbulb, RefreshCw, X } from 'lucide-react';
import type { ChoiceQuestion, Question, TypeQuestion } from '../../types';
import { useApp } from '../../hooks/useApp';
import { ChoiceView, MatchView, OrderView, QuestionHeader, TypeView, WriteView, scrambleToWord, type MatchResult, type OptState } from './QuestionViews';
import { Feedback, WriteAnalysis } from './Feedback';
import { RoundSummary, type RoundItemResult } from './RoundSummary';
import { En, ProgressBar } from '../../components/ui';
import { findVariant, recordAnswer, requeuePosition } from '../../services/learningEngine';
import { isTypeAnswerCorrect } from '../../services/examEngine';
import { checkSentence, type CheckResult } from '../../services/writingChecker';
import { chime } from '../../services/audio';
import { updateAchievements, xpFor } from '../../services/achievements';
import { markTaskDone } from '../../services/dailyPlan';
import { LessonHelp } from '../lessons/LessonPlayer';
import { seeded, shuffle } from '../../utils/text';

const PRAISE = ['בדיוק!', 'יפה מאוד!', 'מצוין!', 'כל הכבוד!', 'נהדר!'];
const PRAISE_NO_HINT = 'כל הכבוד, {הצלחת|הצלחת|הצלחתם} גם בלי רמז.';
const TRY_AGAIN = ['ננסה לחשוב יחד.', 'כמעט! יש כאן פרט קטן שכדאי לבדוק.', 'בואו ניזכר בכלל.'];

type Phase = 'answer' | 'wrong1' | 'done';

interface Props {
  title: string;
  questions: Question[];
  /** pool to find variants for re-asking after a mistake */
  pool?: Question[];
  kind: string;
  taskId?: string | null;
  onExit: () => void;
  onRestart?: () => void;
}

export function PracticeRunner({ title, questions, pool = questions, kind, taskId, onExit, onRestart }: Props) {
  const { t, mutate, profile, customAdjectives } = useApp();
  const [queue, setQueue] = useState<Question[]>(questions);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>('answer');
  const [attempt, setAttempt] = useState(1);
  const [hinted, setHinted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [hidden, setHidden] = useState<string[]>([]);
  const [states, setStates] = useState<Record<string, OptState>>({});
  const [selected, setSelected] = useState<string[]>([]);
  const [text, setText] = useState('');
  const [orderVal, setOrderVal] = useState<number[]>([]);
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);
  const [message, setMessage] = useState<string[]>([]);
  const [check, setCheck] = useState<CheckResult | null>(null);
  const [selfCheck, setSelfCheck] = useState(false);
  const [results, setResults] = useState<RoundItemResult[]>([]);
  const [finished, setFinished] = useState(false);
  const [unlocked, setUnlocked] = useState<string[]>([]);
  const [xpGained, setXpGained] = useState(0);
  const streak = useRef(0);
  const used = useRef(new Set<string>(questions.map((q) => q.id)));
  const requeued = useRef<Record<string, number>>({});
  const startedAt = useRef(Date.now());
  const rnd = useMemo(() => seeded(Date.now() % 100000), []);

  const q = queue[idx];
  const sound = profile?.settings.sound !== false;
  const optionOrder = useMemo(() => (q?.kind === 'choice' ? shuffle(q.options.map((o) => o.id), rnd) : []), [q, rnd]);

  const resetForQuestion = useCallback(() => {
    setPhase('answer');
    setAttempt(1);
    setHinted(false);
    setShowHint(false);
    setHidden([]);
    setStates({});
    setSelected([]);
    setText('');
    setOrderVal([]);
    setLastCorrect(null);
    setMessage([]);
    setCheck(null);
    setSelfCheck(false);
  }, []);

  /* ---------- record & move ---------- */
  const record = useCallback(
    (question: Question, correct: boolean, firstTry: boolean, wasHinted: boolean, answerLabel?: string) => {
      const now = Date.now();
      let xp = 0;
      mutate((p) => {
        recordAnswer(p, { itemId: question.itemId, correct, firstTry, hinted: wasHinted, mode: question.mode, questionId: question.id, answerLabel, now });
        xp = xpFor(correct, wasHinted);
        p.xp += xp;
        if (correct && !wasHinted) {
          streak.current += 1;
          p.bestStreak = Math.max(p.bestStreak, streak.current);
        } else streak.current = 0;
        if (question.kind === 'write' && correct && !wasHinted) p.writingFirstDone = true;
      });
      setXpGained((x) => x + xp);
    },
    [mutate],
  );

  const scheduleVariant = useCallback(
    (question: Question) => {
      const n = requeued.current[question.itemId] ?? 0;
      if (n >= 2) return;
      const v = findVariant(pool, question, used.current) ?? (n === 0 ? question : null);
      if (!v) return;
      requeued.current[question.itemId] = n + 1;
      used.current.add(v.id);
      setQueue((qs) => {
        const pos = requeuePosition(idx, qs.length, rnd);
        const next = qs.slice();
        next.splice(pos, 0, v);
        return next;
      });
    },
    [pool, idx, rnd],
  );

  const correctAnswerLabel = (question: Question): string => {
    if (question.kind === 'choice') return question.correct.map((c) => question.options.find((o) => o.id === c)?.label).join(', ');
    if (question.kind === 'type') return question.answers[0];
    if (question.kind === 'order') return question.answers[0].join(' ');
    if (question.kind === 'write') return question.task.model;
    return '';
  };

  /** central evaluation */
  const evaluate = (correct: boolean, answerLabel: string, why: string[]) => {
    const first = attempt === 1;
    if (correct) {
      if (sound) chime('success');
      const praise = hinted ? 'יפה! {הצלחת|הצלחת|הצלחתם} בעזרת רמז.' : first ? (streak.current >= 2 ? PRAISE_NO_HINT : PRAISE[Math.floor(rnd() * PRAISE.length)]) : 'יפה מאוד – {תיקנת|תיקנת|תיקנתם} את הטעות!';
      setMessage([praise]);
      setLastCorrect(true);
      if (first) {
        record(q, true, true, hinted);
        setResults((r) => [...r, { q, correct: true, hinted }]);
      } else {
        setResults((r) => r.map((x, i) => (i === r.length - 1 ? { ...x, fixed: true } : x)));
      }
      setPhase('done');
    } else {
      if (sound) chime('error');
      setLastCorrect(false);
      if (first) {
        record(q, false, true, hinted, answerLabel);
        setResults((r) => [...r, { q, correct: false, hinted, wrong: answerLabel }]);
        scheduleVariant(q);
        setMessage([TRY_AGAIN[Math.floor(rnd() * TRY_AGAIN.length)], ...why]);
        setPhase('wrong1');
      } else {
        setMessage(['זה עדיין לא זה – הנה התשובה הנכונה:', ...why]);
        reveal();
        setPhase('done');
      }
    }
  };

  const reveal = () => {
    if (q.kind === 'choice') {
      setStates((s) => {
        const next: Record<string, OptState> = { ...s };
        q.correct.forEach((c) => (next[c] = 'correct'));
        return next;
      });
    }
  };

  /* ---------- per-kind submit ---------- */
  const pickChoice = (id: string) => {
    if (q.kind !== 'choice' || phase === 'done') return;
    const cq = q as ChoiceQuestion;
    if (cq.correct.length > 1) {
      setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
      setStates((s) => ({ ...s, [id]: s[id] === 'selected' ? undefined : 'selected' }));
      return;
    }
    const ok = cq.correct.includes(id);
    const opt = cq.options.find((o) => o.id === id)!;
    setStates((s) => ({ ...s, [id]: ok ? 'correct' : 'wrong' }));
    if (!ok) setHidden((h) => [...h, id]);
    evaluate(ok, opt.label, ok ? [] : [opt.why ?? q.explain ?? ''].filter(Boolean));
  };

  const submitMulti = () => {
    if (q.kind !== 'choice') return;
    const ok = selected.length === q.correct.length && q.correct.every((c) => selected.includes(c));
    const st: Record<string, OptState> = {};
    selected.forEach((s) => (st[s] = q.correct.includes(s) ? 'correct' : 'wrong'));
    setStates(st);
    evaluate(ok, selected.join(','), ok ? [] : [q.explain ?? ''].filter(Boolean));
  };

  const submitType = () => {
    if (q.kind !== 'type') return;
    const value = scrambleToWord(q as TypeQuestion, text);
    if (!value.trim()) return;
    const ok = isTypeAnswerCorrect(q as TypeQuestion, value);
    evaluate(ok, value, ok ? [] : [q.explain ?? ''].filter(Boolean));
    if (!ok) setText('');
  };

  const submitOrder = () => {
    if (q.kind !== 'order') return;
    const seq = orderVal.map((i) => q.tokens[i]);
    const ok = q.answers.some((a) => a.length === seq.length && a.every((tk, i) => tk === seq[i]));
    evaluate(ok, seq.join(' '), ok ? [] : [q.explain ?? ''].filter(Boolean));
    if (!ok) setOrderVal([]);
  };

  const submitWrite = () => {
    if (q.kind !== 'write' || !text.trim()) return;
    const r = checkSentence(text, q.task, customAdjectives.map((a) => a.en));
    setCheck(r);
    if (r.uncertain && attempt === 1) {
      setSelfCheck(true);
      setMessage(['לא {הצלחתי|הצלחתי|הצלחתי} לבדוק את המשפט עד הסוף. {השווה|השווי|השוו} למשפט לדוגמה:']);
      return;
    }
    evaluate(r.ok, text, r.feedback);
  };

  const useHint = () => {
    setHinted(true);
    setShowHint(true);
    if (q.kind === 'choice' && !q.hint && q.options.length >= 3 && q.correct.length === 1) {
      const wrong = q.options.filter((o) => !q.correct.includes(o.id) && !hidden.includes(o.id));
      if (wrong.length > 1) setHidden((h) => [...h, wrong[Math.floor(rnd() * wrong.length)].id]);
    }
  };

  const showAnswer = () => {
    // explicit help: reveal (counts as not independent)
    setHinted(true);
    if (attempt === 1 && phase === 'answer') {
      record(q, false, true, true, 'עזרה');
      setResults((r) => [...r, { q, correct: false, hinted: true, wrong: 'ביקשת לראות את התשובה' }]);
      scheduleVariant(q);
    }
    reveal();
    setMessage(['הנה התשובה – {נסה|נסי|נסו} לזכור אותה, היא תחזור בהמשך.', q.explain ?? ''].filter(Boolean));
    setLastCorrect(false);
    setPhase('done');
  };

  const next = () => {
    if (idx + 1 >= queue.length) {
      finish();
      return;
    }
    setIdx((i) => i + 1);
    resetForQuestion();
  };

  const finish = () => {
    const now = Date.now();
    const total = results.length;
    const correct = results.filter((r) => r.correct).length;
    let unlockedNow: string[] = [];
    mutate((p) => {
      p.rounds.push({ at: now, kind, total, correct, minutes: Math.round((now - startedAt.current) / 60000) });
      if (p.rounds.length > 200) p.rounds.shift();
      p.stars += 1 + (total && correct / total >= 0.8 ? 1 : 0);
      markTaskDone(p, taskId, now);
      unlockedNow = updateAchievements(p, now);
    });
    setUnlocked(unlockedNow);
    if (sound) chime('complete');
    setFinished(true);
  };

  const onMatchDone = useCallback(
    (res: MatchResult[]) => {
      res.forEach((r) => {
        const mq: Question = { ...(queue[idx] as Question), itemId: r.itemId, mode: 'match' };
        record(mq, r.firstTry, true, false, r.wrongWith);
      });
      setResults((rs) => [...rs, ...res.map((r) => ({ q: { ...(queue[idx] as Question), itemId: r.itemId }, correct: r.firstTry, hinted: false, wrong: r.wrongWith }))]);
      setMessage([res.every((r) => r.firstTry) ? 'מושלם – כל הזוגות נכונים בניסיון ראשון!' : 'כל הזוגות הותאמו! מילים שהתבלבלו בהן יחזרו לתרגול.']);
      setLastCorrect(true);
      setPhase('done');
    },
    [queue, idx, record],
  );

  useEffect(() => {
    if (!q && !finished && queue.length === 0) setFinished(true);
  }, [q, finished, queue.length]);

  if (finished || !q) {
    return <RoundSummary title={title} results={results} xp={xpGained} unlocked={unlocked} onExit={onExit} onRestart={onRestart} />;
  }

  const answered = phase !== 'answer';
  const canHint = phase === 'answer' && !hinted && q.kind !== 'match' && (q.hint || (q.kind === 'choice' && q.options.length >= 3 && q.correct.length === 1));

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4 safe-top">
      <div className="sticky top-0 z-20 -mx-4 flex items-center gap-3 bg-bg/95 px-4 py-3 backdrop-blur">
        <button type="button" className="btn btn-ghost !min-h-12 !w-12 !p-0" onClick={onExit} aria-label="יציאה מהאימון (ההתקדמות נשמרת)">
          <X className="h-6 w-6" aria-hidden />
        </button>
        <ProgressBar value={idx / queue.length} label="התקדמות בסבב" tone="ribbon" />
        <span className="shrink-0 text-sm font-semibold text-muted" aria-live="polite">
          {idx + 1}/{queue.length}
        </span>
      </div>
      <p className="mb-2 text-center text-xs font-semibold uppercase tracking-wide text-muted">{title}</p>
      <div className="-mt-1 mb-3 flex justify-center">
        <LessonHelp question={q} />
      </div>

      <section key={`${q.id}-${idx}`} className="anim-rise flex flex-1 flex-col gap-5 pb-48" aria-live="polite">
        <QuestionHeader q={q} />

        {q.kind === 'choice' && (
          <>
            <ChoiceView q={q} order={optionOrder} states={states} hidden={hidden} disabled={phase === 'done'} onPick={pickChoice} />
            {q.correct.length > 1 && phase !== 'done' && (
              <button type="button" className="btn btn-primary" disabled={!selected.length} onClick={submitMulti}>
                בדיקה
              </button>
            )}
          </>
        )}
        {q.kind === 'type' && (
          <>
            <TypeView q={q} value={text} onChange={setText} onSubmit={submitType} disabled={phase === 'done'} state={phase === 'done' ? (lastCorrect ? 'correct' : 'wrong') : undefined} />
            {phase !== 'done' && (
              <button type="button" className="btn btn-primary" disabled={!text} onClick={submitType}>
                בדיקה
              </button>
            )}
            {phase === 'done' && !lastCorrect && (
              <p className="text-center">
                התשובה: <En className="text-xl font-bold">{correctAnswerLabel(q)}</En>
              </p>
            )}
          </>
        )}
        {q.kind === 'order' && (
          <>
            <OrderView q={q} value={phase === 'done' && !lastCorrect ? q.answers[0].map((tk) => q.tokens.indexOf(tk)) : orderVal} onChange={setOrderVal} disabled={phase === 'done'} state={phase === 'done' ? (lastCorrect ? 'correct' : undefined) : undefined} />
            {phase !== 'done' && (
              <button type="button" className="btn btn-primary" disabled={orderVal.length !== q.tokens.length} onClick={submitOrder}>
                בדיקה
              </button>
            )}
          </>
        )}
        {q.kind === 'write' && (
          <>
            <WriteView q={q} value={text} onChange={setText} onSubmit={submitWrite} disabled={phase === 'done'} scaffold={q.task.level === 1} />
            {check && <WriteAnalysis result={check} task={q.task} />}
            {selfCheck && phase === 'answer' ? (
              <div className="card flex flex-col gap-3 p-4">
                <p className="text-center">
                  משפט לדוגמה: <En className="text-xl font-bold">{q.task.model}</En>
                </p>
                <button
                  type="button"
                  className="btn btn-soft"
                  onClick={() => {
                    // self-check: counts as success with help (not independent)
                    setHinted(true);
                    record(q, true, true, true);
                    setResults((r) => [...r, { q, correct: true, hinted: true }]);
                    setMessage(['יפה! בדיקה עצמית היא דרך מצוינת ללמוד.']);
                    setLastCorrect(true);
                    setPhase('done');
                  }}
                >
                  {t('המשפט שלי נכון ומתאים')}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setSelfCheck(false);
                    setCheck(null);
                    setMessage([]);
                  }}
                >
                  {t('{אתקן|אתקן|נתקן} ו{אנסה|אנסה|ננסה} שוב')}
                </button>
              </div>
            ) : (
              phase !== 'done' && (
                <button type="button" className="btn btn-primary" disabled={!text.trim()} onClick={submitWrite}>
                  בדיקת המשפט
                </button>
              )
            )}
            {phase === 'done' && !lastCorrect && (
              <p className="text-center">
                משפט נכון: <En className="text-xl font-bold">{q.task.model}</En>
              </p>
            )}
          </>
        )}
        {q.kind === 'match' && phase === 'answer' && <MatchView q={q} onDone={onMatchDone} />}

        {showHint && phase === 'answer' && (
          <div className="anim-pop flex items-start gap-2 rounded-2xl bg-warn-soft p-3 text-warn">
            <Lightbulb className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
            <p>{q.hint ? t(q.hint) : 'הורדתי תשובה אחת שבוודאות לא נכונה.'}</p>
          </div>
        )}

        {phase === 'answer' && q.kind !== 'match' && (
          <div className="flex flex-wrap justify-center gap-2">
            {canHint && (
              <button type="button" className="btn btn-ghost !min-h-11 text-sm" onClick={useHint}>
                <Lightbulb className="h-4 w-4" aria-hidden /> רמז
              </button>
            )}
            <button type="button" className="btn btn-ghost !min-h-11 text-sm" onClick={showAnswer}>
              <Eye className="h-4 w-4" aria-hidden /> הראו לי את התשובה
            </button>
          </div>
        )}
      </section>

      {answered && (
        <Feedback
          correct={!!lastCorrect}
          lines={message.map(t)}
          explain={phase === 'done' && q.explain && !message.includes(q.explain) ? t(q.explain) : undefined}
          model={phase === 'done' ? q.model : undefined}
          actions={
            phase === 'wrong1' ? (
              <>
                <button type="button" className="btn btn-primary flex-[2]" onClick={() => {
                  setAttempt(2);
                  setPhase('answer');
                  setMessage([]);
                  setStates((s) => Object.fromEntries(Object.entries(s).filter(([, v]) => v !== 'wrong')));
                  setCheck(null);
                }}>
                  <RefreshCw className="h-5 w-5" aria-hidden /> {t('{נסה|נסי|נסו} שוב')}
                </button>
                <button type="button" className="btn btn-ghost flex-1" onClick={showAnswer}>
                  תשובה
                </button>
              </>
            ) : (
              <button type="button" className="btn btn-primary w-full" onClick={next} autoFocus>
                {idx + 1 >= queue.length ? 'סיום הסבב' : 'המשך'}
              </button>
            )
          }
        />
      )}
    </div>
  );
}
