import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, ArrowRight, Clock, Flag, LayoutGrid, Pause, Play, RotateCcw, Timer, X } from 'lucide-react';
import type { ExamAttempt, Question } from '../../types';
import { EXAMS } from '../../data/exams';
import { LISTENING_BY_ID } from '../../data/listening';
import { READING_BY_ID } from '../../data/reading';
import { useApp } from '../../hooks/useApp';
import { En, Page, ProgressBar, Ring, SectionTitle, Sheet, TopBar, Confetti } from '../../components/ui';
import { Illustration } from '../../components/illustrations/Illustration';
import { Medal } from '../../components/illustrations/Mascot';
import { buildExam, gradeAnswer, isAnswered, newAttempt, pickQuickIds, scoreExam, SECTION_INFO, SECTION_ORDER, type BuiltExam } from '../../services/examEngine';
import { recordAnswer, recordPassage } from '../../services/learningEngine';
import { hasEnglishVoice, loadVoices, speakScript, stop, ttsSupported, chime } from '../../services/audio';
import { checkSentence } from '../../services/writingChecker';
import { markTaskDone } from '../../services/dailyPlan';
import { updateAchievements } from '../../services/achievements';
import { ChoiceView, OrderView, QuestionHeader, TypeView, WriteView, type OptState } from '../runner/QuestionViews';
import { MixedText, WriteAnalysis } from '../runner/Feedback';
import { seeded, shuffle } from '../../utils/text';

export const MAX_PLAYS = 2;

function sectionTitle(s: string) {
  return s === 'mixed' ? 'שאלות מעורבות' : SECTION_INFO[s as keyof typeof SECTION_INFO].title;
}

/* ------------------------------ hub ------------------------------ */

export function ExamHub() {
  const { progress, t } = useApp();
  const best = (id: string) => progress.examHistory.filter((e) => e.examId === id).reduce<number | null>((m, e) => (m == null ? e.score : Math.max(m, e.score)), null);
  const cards = [
    ...EXAMS.map((e) => ({ id: e.id, title: e.title, desc: '37 שאלות · 100 נקודות · כל חלקי המבחן', art: 'track-exam' })),
    { id: 'quick', title: 'מבחן קצר', desc: '10 שאלות מעורבות · כ-10 דקות', art: 'track-grammar' },
  ];
  return (
    <>
      <TopBar title="מבחן לדוגמה" back={false} />
      <Page>
        <div className="hero mt-2 rounded-[1.5rem] p-5 text-white">
          <p className="text-xl font-extrabold">{t('מוכנ{|ה|ים} לנסות מבחן?')}</p>
          <p className="mt-1 text-sm opacity-90">מבחן לדוגמה עוזר לבדוק מה כבר יודעים. אין רמזים ואין משוב מיידי – התשובות והסברים מופיעים בסוף.</p>
        </div>
        <SectionTitle>בחירת מבחן</SectionTitle>
        <ul className="grid gap-3">
          {cards.map((c) => {
            const a = progress.exams[c.id];
            const inProgress = a && !a.submitted;
            const b = best(c.id);
            return (
              <li key={c.id}>
                <Link to={`/exam/${c.id}`} className="card flex min-h-20 items-center gap-3 p-3">
                  <Illustration name={c.art} className="h-14 w-14" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-lg font-bold">{c.title}</span>
                    <span className="block text-sm text-muted">{c.desc}</span>
                    <span className="mt-1 flex flex-wrap gap-2">
                      {inProgress && <span className="chip bg-warn-soft text-warn">באמצע – אפשר להמשיך</span>}
                      {b != null && <span className="chip bg-ok-soft text-ok">ציון הכי טוב: {b}</span>}
                    </span>
                  </span>
                  <ArrowLeft className="h-5 w-5 text-muted" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 rounded-2xl bg-soft p-3 text-sm leading-relaxed">
          חלוקת הנקודות היא החלטה שלנו לצורך תרגול בלבד ואינה החלוקה הרשמית של המורה: הבנת הנשמע 20 · אוצר מילים 25 · כינויי גוף 10 · To Be 15 · הבנת הנקרא 20 · כתיבה 10.
        </p>
        {progress.examHistory.length > 0 && (
          <>
            <SectionTitle>מבחנים קודמים</SectionTitle>
            <ul className="card divide-y divide-[#efedf6]">
              {[...progress.examHistory].reverse().slice(0, 8).map((e) => (
                <li key={e.at} className="flex min-h-12 items-center justify-between px-4 py-2 text-sm">
                  <span>{e.examId === 'quick' ? 'מבחן קצר' : `מבחן ${e.examId}`}</span>
                  <span className="text-muted">{new Date(e.at).toLocaleDateString('he-IL')}</span>
                  <b>{e.score}</b>
                </li>
              ))}
            </ul>
          </>
        )}
      </Page>
    </>
  );
}

/* ------------------------------ run ------------------------------ */

export function ExamRun() {
  const { id = 'A' } = useParams();
  const { progress, mutate, t } = useApp();
  const nav = useNavigate();
  const valid = id === 'quick' || EXAMS.some((e) => e.id === id);
  const saved = progress.exams[id];
  const active = saved && !saved.submitted ? saved : null;
  const [started, setStarted] = useState(false);
  const [timed, setTimed] = useState(false);

  if (!valid) {
    return (
      <>
        <TopBar title="לא נמצא" />
        <Page>
          <Link to="/exam" className="btn btn-primary mt-6 w-full">
            לרשימת המבחנים
          </Link>
        </Page>
      </>
    );
  }

  const start = (fresh: boolean) => {
    if (fresh) {
      const now = Date.now();
      const qids = id === 'quick' ? pickQuickIds(now) : undefined;
      const limit = timed ? (id === 'quick' ? 12 : 50) : undefined;
      mutate((p) => {
        p.exams[id] = newAttempt(id, now, limit, qids);
      });
    }
    setStarted(true);
  };

  if (started && progress.exams[id] && !progress.exams[id].submitted) {
    return <ExamSession key={progress.exams[id].startedAt} examId={id} attempt={progress.exams[id]} />;
  }

  const isQuick = id === 'quick';
  return (
    <>
      <TopBar title={isQuick ? 'מבחן קצר' : `מבחן ${id}`} />
      <Page>
        <div className="card mt-2 flex flex-col items-center gap-3 p-5 text-center">
          <Medal className="h-20 w-20" tone="violet" />
          <h1 className="text-2xl font-extrabold">{isQuick ? 'מבחן קצר – 10 שאלות' : `מבחן לדוגמה ${id}`}</h1>
          <ul className="w-full space-y-2 text-start text-sm leading-relaxed">
            {!isQuick && (
              <li>
                • <MixedText text="6 חלקים: הבנת הנשמע, אוצר מילים, כינויי גוף, To Be, הבנת הנקרא וכתיבה." />
              </li>
            )}
            <li>• אין רמזים, תרגום או משוב מיידי – בסוף יופיעו התשובות וההסברים.</li>
            {!isQuick && <li>• בהבנת הנשמע אפשר לשמוע את הקטע {MAX_PLAYS} פעמים (החלטה שלנו לתרגול).</li>}
            <li>• אפשר לדלג ולחזור, ולסמן שאלה בדגל כדי לבדוק אותה שוב.</li>
            <li>• ההתקדמות נשמרת אוטומטית – אפשר לסגור ולהמשיך אחר כך.</li>
          </ul>
          {!active && (
            <label className="flex w-full items-center justify-between gap-3 rounded-2xl bg-soft/60 p-3 text-start">
              <span>
                <span className="block font-semibold">מבחן עם שעון (רשות)</span>
                <span className="block text-xs text-muted">{isQuick ? '12 דקות' : '50 דקות'} · בלי שעון זו ברירת המחדל</span>
              </span>
              <input type="checkbox" className="h-6 w-6 accent-[var(--c-primary)]" checked={timed} onChange={(e) => setTimed(e.target.checked)} />
            </label>
          )}
        </div>
        <div className="mt-4 grid gap-3">
          {active ? (
            <>
              <button type="button" className="btn btn-primary w-full" onClick={() => start(false)}>
                {t('{המשך|המשיכי|המשיכו} מהמקום שעצרת')}
              </button>
              <button type="button" className="btn btn-ghost w-full" onClick={() => start(true)}>
                <RotateCcw className="h-5 w-5" aria-hidden /> התחלה מחדש
              </button>
            </>
          ) : (
            <button type="button" className="btn btn-primary w-full" onClick={() => start(true)}>
              {t('{התחל|התחילי|התחילו} את המבחן')}
            </button>
          )}
          <button type="button" className="btn btn-ghost w-full" onClick={() => nav('/exam')}>
            חזרה
          </button>
        </div>
      </Page>
    </>
  );
}

function useExam(examId: string, attempt: ExamAttempt | undefined): BuiltExam {
  return useMemo(() => buildExam(examId, attempt?.questionIds), [examId, attempt?.questionIds]);
}

function ExamSession({ examId, attempt }: { examId: string; attempt: ExamAttempt }) {
  const { mutate, t, profile, toast } = useApp();
  const nav = useNavigate();
  const exam = useExam(examId, attempt);
  const [i, setI] = useState(Math.min(attempt.current, exam.questions.length - 1));
  const [overview, setOverview] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [now, setNow] = useState(Date.now());
  const eq = exam.questions[i];
  const answer = attempt.answers[eq.key];
  const submitted = useRef(false);

  const save = (fn: (a: ExamAttempt) => void) =>
    mutate((p) => {
      const a = p.exams[examId];
      if (!a) return;
      fn(a);
      a.updatedAt = Date.now();
    });

  const setAnswer = (v: unknown) => save((a) => void (a.answers[eq.key] = v));
  const go = (n: number) => {
    stop();
    setPlaying(false);
    setI(n);
    save((a) => void (a.current = n));
    window.scrollTo(0, 0);
  };

  const unanswered = exam.questions.filter((q) => !isAnswered(q.q, attempt.answers[q.key])).length;

  const submit = () => {
    if (submitted.current) return;
    submitted.current = true;
    stop();
    const res = scoreExam(exam, attempt);
    const at = Date.now();
    mutate((p) => {
      const a = p.exams[examId];
      a.submitted = true;
      a.score = res.score;
      a.sections = res.sections;
      a.updatedAt = at;
      p.examHistory.push({ examId, at, score: res.score, sections: res.sections });
      // feed the learning engine: wrong exam answers show up in "my mistakes"
      const passages: Record<string, { got: number; n: number }> = {};
      for (const q of exam.questions) {
        const frac = gradeAnswer(q.q, a.answers[q.key]);
        if (q.passageId) {
          const s = (passages[q.q.itemId] ??= { got: 0, n: 0 });
          s.got += frac;
          s.n += 1;
          continue;
        }
        if (!isAnswered(q.q, a.answers[q.key])) continue;
        recordAnswer(p, { itemId: q.q.itemId, correct: frac >= 0.999, firstTry: true, hinted: false, mode: `exam-${q.q.mode}`, questionId: q.q.id, answerLabel: answerText(q.q, a.answers[q.key]), now: at });
      }
      for (const [itemId, s] of Object.entries(passages)) recordPassage(p, itemId, s.got / s.n, false, at, s.n);
      p.xp += Math.round(res.score);
      p.stars += res.score >= 85 ? 3 : res.score >= 60 ? 2 : 1;
      markTaskDone(p, 'exam', at);
      updateAchievements(p, at);
    });
    chime('complete');
    nav(`/exam/${examId}/result`, { replace: true });
  };

  // optional timer
  const deadline = attempt.timeLimitMin ? attempt.startedAt + attempt.timeLimitMin * 60_000 : null;
  useEffect(() => {
    if (!deadline) return;
    const h = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(h);
  }, [deadline]);
  const left = deadline ? Math.max(0, deadline - now) : null;
  useEffect(() => {
    if (left === 0) {
      toast('הזמן הסתיים – המבחן נשלח עם התשובות שנשמרו.', 'info');
      submit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left === 0]);

  useEffect(() => () => stop(), []);

  const passage = eq.passageId ? (eq.section === 'listening' ? LISTENING_BY_ID[eq.passageId] : READING_BY_ID[eq.passageId]) : null;
  const plays = eq.passageId ? (attempt.listenCounts[eq.passageId] ?? 0) : 0;

  const playPassage = async () => {
    if (!passage) return;
    if (playing) {
      stop();
      setPlaying(false);
      return;
    }
    if (plays >= MAX_PLAYS) return;
    if (!ttsSupported()) {
      toast('ההשמעה אינה זמינה בדפדפן הזה. אפשר לדלג על החלק הזה ולחזור אליו במכשיר אחר.', 'info');
      return;
    }
    setPlaying(true);
    await loadVoices();
    if (!hasEnglishVoice()) {
      setPlaying(false);
      toast('לא נמצא קול באנגלית במכשיר.', 'info');
      return;
    }
    const ok = await speakScript(passage.lines, profile?.settings.rate ?? 0.9);
    setPlaying(false);
    // a play that failed or was stopped is not counted
    if (ok) save((a) => void (a.listenCounts[passage.id] = (a.listenCounts[passage.id] ?? 0) + 1));
  };

  const flagged = attempt.flagged.includes(eq.key);
  const sectionStart = exam.questions.findIndex((q) => q.section === eq.section);
  const newSection = i === sectionStart;

  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col px-4 safe-top">
      <div className="flex items-center gap-2 py-3">
        <button type="button" className="btn btn-ghost !min-h-12 !w-12 !p-0" onClick={() => nav('/exam')} aria-label="יציאה (ההתקדמות נשמרת)">
          <X className="h-6 w-6" aria-hidden />
        </button>
        <ProgressBar value={(exam.questions.length - unanswered) / exam.questions.length} label="שאלות שנענו" />
        {left != null && (
          <span className={`chip ${left < 5 * 60_000 ? 'bg-warn-soft text-warn' : 'bg-soft text-primary'}`} aria-label="זמן שנותר">
            <Timer className="h-4 w-4" aria-hidden />
            {Math.floor(left / 60_000)}:{String(Math.floor((left % 60_000) / 1000)).padStart(2, '0')}
          </span>
        )}
        <button type="button" className="btn btn-ghost !min-h-12 !w-12 !p-0" onClick={() => setOverview(true)} aria-label="מפת השאלות">
          <LayoutGrid className="h-6 w-6" aria-hidden />
        </button>
      </div>

      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-muted">
          {sectionTitle(eq.section)} · שאלה {i + 1} מתוך {exam.questions.length} · {eq.points} נק׳
        </p>
        <button
          type="button"
          className={`chip !min-h-11 !px-3 ${flagged ? 'bg-warn-soft text-warn' : 'bg-[#efedf6] text-muted'}`}
          aria-pressed={flagged}
          onClick={() => save((a) => void (a.flagged = flagged ? a.flagged.filter((k) => k !== eq.key) : [...a.flagged, eq.key]))}
        >
          <Flag className="h-4 w-4" aria-hidden /> {flagged ? 'מסומנת לבדיקה' : 'סימון לבדיקה'}
        </button>
      </div>
      {newSection && eq.section !== 'mixed' && <h2 className="mt-1 text-xl font-extrabold">{SECTION_INFO[eq.section].title}</h2>}

      {passage && eq.section === 'listening' && (
        <div className="card mt-3 flex items-center gap-3 p-3">
          <button
            type="button"
            className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-primary text-white disabled:opacity-40"
            onClick={playPassage}
            disabled={!playing && plays >= MAX_PLAYS}
            aria-label={playing ? 'עצירה' : 'השמעת הקטע'}
          >
            {playing ? <Pause className="h-7 w-7" aria-hidden /> : <Play className="h-7 w-7" aria-hidden />}
          </button>
          <div className="flex-1 text-sm">
            <p className="font-semibold">קטע האזנה</p>
            <p className="text-muted">
              {plays >= MAX_PLAYS ? 'הקטע הושמע פעמיים.' : `נותרו ${MAX_PLAYS - plays} השמעות`} {playing && '· מקשיבים…'}
            </p>
          </div>
        </div>
      )}
      {passage && eq.section === 'reading' && (
        <details className="card mt-3 p-3" open>
          <summary className="min-h-11 cursor-pointer font-semibold">
            הטקסט: <En>{passage.title}</En>
          </summary>
          <div dir="ltr" lang="en" className="mt-2 space-y-1">
            {passage.lines.map((l, k) => (
              <p key={k} className="font-learn text-lg leading-relaxed">
                {l.speaker && <b className="me-1">{l.speaker}:</b>}
                {l.text}
              </p>
            ))}
          </div>
        </details>
      )}

      <div className="card mt-3 p-4">
        <QuestionHeader q={eq.q} examMode showHelper={false} />
        <div className="mt-4">
          <ExamAnswer key={eq.key} q={eq.q} value={answer} onChange={setAnswer} />
        </div>
      </div>

      <div className="safe-bottom sticky bottom-0 mt-auto flex gap-2 bg-gradient-to-t from-bg via-bg to-transparent py-4">
        <button type="button" className="btn btn-ghost" disabled={i === 0} onClick={() => go(i - 1)}>
          <ArrowRight className="h-5 w-5" aria-hidden /> הקודמת
        </button>
        {i < exam.questions.length - 1 ? (
          <button type="button" className="btn btn-primary flex-1" onClick={() => go(i + 1)}>
            {isAnswered(eq.q, answer) ? 'הבאה' : 'דילוג'} <ArrowLeft className="h-5 w-5" aria-hidden />
          </button>
        ) : (
          <button type="button" className="btn btn-primary flex-1" onClick={() => setConfirm(true)}>
            סיום והגשה
          </button>
        )}
      </div>

      <Sheet open={overview} onClose={() => setOverview(false)} title="מפת השאלות">
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-8" dir="ltr">
          {exam.questions.map((q, k) => {
            const done = isAnswered(q.q, attempt.answers[q.key]);
            const fl = attempt.flagged.includes(q.key);
            return (
              <button
                key={q.key}
                type="button"
                onClick={() => {
                  setOverview(false);
                  go(k);
                }}
                className={`relative grid h-12 place-items-center rounded-xl border-2 font-bold ${k === i ? 'border-primary' : 'border-transparent'} ${done ? 'bg-soft text-primary' : 'bg-[#f1f0f6] text-muted'}`}
                aria-label={`שאלה ${k + 1}${done ? ', נענתה' : ', לא נענתה'}${fl ? ', מסומנת' : ''}`}
              >
                {k + 1}
                {fl && <Flag className="absolute -top-1 -end-1 h-4 w-4 text-warn" aria-hidden />}
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-sm text-muted">
          {exam.questions.length - unanswered} נענו · {unanswered} לא נענו · {attempt.flagged.length} מסומנות
        </p>
        <button
          type="button"
          className="btn btn-primary mt-3 w-full"
          onClick={() => {
            setOverview(false);
            setConfirm(true);
          }}
        >
          הגשת המבחן
        </button>
      </Sheet>

      <Sheet open={confirm} onClose={() => setConfirm(false)} title="להגיש את המבחן?">
        {unanswered > 0 ? (
          <p className="flex items-start gap-2 rounded-2xl bg-warn-soft p-3 text-warn">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
            {unanswered === 1 ? 'נשארה שאלה אחת בלי תשובה.' : `נשארו ${unanswered} שאלות בלי תשובה.`} {t('אפשר לחזור אליהן לפני ההגשה.')}
          </p>
        ) : (
          <p>{t('{ענית|ענית|עניתם} על כל השאלות. כל הכבוד!')}</p>
        )}
        {attempt.flagged.length > 0 && <p className="mt-2 text-sm text-muted">יש {attempt.flagged.length} שאלות מסומנות לבדיקה.</p>}
        <div className="mt-4 grid gap-2">
          <button type="button" className="btn btn-primary" onClick={submit}>
            הגשה וקבלת ציון
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setConfirm(false);
              const first = exam.questions.findIndex((q) => !isAnswered(q.q, attempt.answers[q.key]));
              if (first >= 0) go(first);
            }}
          >
            {unanswered ? 'חזרה לשאלות שלא נענו' : 'חזרה למבחן'}
          </button>
        </div>
      </Sheet>
    </div>
  );
}

function ExamAnswer({ q, value, onChange }: { q: Question; value: unknown; onChange: (v: unknown) => void }) {
  const order = useMemo(() => {
    if (q.kind !== 'choice') return [];
    const ids = q.options.map((o) => o.id);
    return q.mode === 'tf' ? ids : shuffle(ids, seeded(q.id.length * 7 + ids.length));
  }, [q]);
  if (q.kind === 'choice') {
    const sel = (value as string[] | undefined) ?? [];
    const states: Record<string, OptState> = Object.fromEntries(sel.map((s) => [s, 'selected' as OptState]));
    return (
      <ChoiceView
        q={q}
        order={order}
        states={states}
        onPick={(id) => onChange(q.correct.length > 1 ? (sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id]) : [id])}
      />
    );
  }
  if (q.kind === 'type') return <TypeView q={q} value={(value as string) ?? ''} onChange={onChange} />;
  if (q.kind === 'order') {
    const tokens = (value as string[] | undefined) ?? [];
    const used = new Set<number>();
    const idx = tokens.map((tk) => {
      const k = q.tokens.findIndex((x, j) => x === tk && !used.has(j));
      used.add(k);
      return k;
    });
    return <OrderView q={q} value={idx} onChange={(v) => onChange(v.map((k) => q.tokens[k]))} />;
  }
  if (q.kind === 'write') return <WriteView q={q} value={(value as string) ?? ''} onChange={onChange} />;
  return null;
}

/* ------------------------------ result ------------------------------ */

function answerText(q: Question, a: unknown): string {
  if (a == null) return '';
  if (q.kind === 'choice') return ((a as string[]) ?? []).map((id) => q.options.find((o) => o.id === id)?.label ?? '').join(', ');
  if (q.kind === 'order') return (a as string[]).join(q.tokens.some((t) => t.length > 14) ? ' → ' : ' ');
  return String(a);
}

function correctText(q: Question): string {
  if (q.kind === 'choice') return q.correct.map((id) => q.options.find((o) => o.id === id)?.label ?? '').join(', ');
  if (q.kind === 'type') return q.answers[0];
  if (q.kind === 'order') return q.answers[0].join(q.tokens.some((t) => t.length > 14) ? ' → ' : ' ');
  if (q.kind === 'write') return q.task.model;
  return '';
}

export function ExamResult() {
  const { id = 'A' } = useParams();
  const { progress, t, customAdjectives } = useApp();
  const nav = useNavigate();
  const attempt = progress.exams[id];
  const exam = useExam(id, attempt);
  const [onlyWrong, setOnlyWrong] = useState(true);
  if (!attempt?.submitted) {
    return (
      <>
        <TopBar title="תוצאות" />
        <Page>
          <p className="mt-6 text-center text-muted">עוד אין תוצאות למבחן הזה.</p>
          <Link to={`/exam/${id}`} className="btn btn-primary mt-4 w-full">
            למבחן
          </Link>
        </Page>
      </>
    );
  }
  const res = scoreExam(exam, attempt);
  const scale = 100 / res.total;
  const score = Math.round(res.score * scale);
  const sections = (id === 'quick' ? ['mixed'] : SECTION_ORDER).map((s) => ({ s, ...(res.sections[s] ?? { got: 0, max: 0 }) }));
  const SKILL_SECTION: Record<string, string> = { vocab: 'vocab', confusables: 'vocab', pronouns: 'pronouns', tobe: 'tobe', writing: 'writing', listening: 'listening', reading: 'reading' };
  const bySkill: Record<string, { got: number; max: number }> = {};
  if (id === 'quick')
    exam.questions.forEach((eq, k) => {
      const key = SKILL_SECTION[eq.q.skill] ?? 'vocab';
      const b = (bySkill[key] ??= { got: 0, max: 0 });
      b.got += res.perQuestion[k].got;
      b.max += res.perQuestion[k].max;
    });
  const recSource = id === 'quick' ? Object.entries(bySkill).map(([s, v]) => ({ s, ...v })) : sections;
  const weakSections = recSource.filter((x) => x.max && x.got / x.max < 0.75).sort((a, b) => a.got / a.max - b.got / b.max);
  const recs: { text: string; to: string }[] = weakSections.slice(0, 3).map((x) => {
    const map: Record<string, string> = { listening: '/listening', vocab: '/run/weak-vocab', pronouns: '/run/pronouns', tobe: '/grammar', reading: '/reading', writing: '/writing', mixed: '/run/mistakes' };
    return { text: `לחזק את ${sectionTitle(x.s)} (${Math.round((x.got / x.max) * 100)}%)`, to: map[x.s] };
  });
  const wrongCount = res.perQuestion.filter((p) => p.got < p.max).length;

  return (
    <div className="mx-auto max-w-3xl px-4 pb-10 safe-top">
      <Confetti show={score >= 85} />
      <div className="flex items-center gap-2 py-3">
        <button type="button" className="btn btn-ghost !min-h-12 !w-12 !p-0" onClick={() => nav('/exam')} aria-label="חזרה">
          <X className="h-6 w-6" aria-hidden />
        </button>
        <h1 className="text-lg font-bold">{exam.title} – תוצאות</h1>
      </div>
      <div className="card flex flex-col items-center gap-2 p-5 text-center">
        <Ring value={score / 100} size={132} stroke={12} label={`ציון ${score} מתוך 100`}>
          <span className="text-4xl font-extrabold">{score}</span>
          <span className="text-xs text-muted">מתוך 100</span>
        </Ring>
        <p className="text-xl font-extrabold">{score >= 85 ? t('{עבודה|עבודה|עבודה} מצוינת!') : score >= 60 ? 'יפה מאוד! יש על מה לבנות.' : t('{עשית|עשית|עשיתם} צעד חשוב – עכשיו יודעים מה לחזק.')}</p>
        <p className="text-sm text-muted">זה ציון במבחן תרגול, לא חיזוי של הציון במבחן האמיתי.</p>
      </div>

      {id !== 'quick' && (
        <>
          <SectionTitle>לפי נושאים</SectionTitle>
          <ul className="card divide-y divide-[#efedf6]">
            {sections.map((x) => (
              <li key={x.s} className="flex items-center gap-3 px-4 py-3">
                <span className="w-32 shrink-0 text-sm font-semibold">{sectionTitle(x.s)}</span>
                <ProgressBar value={x.max ? x.got / x.max : 0} tone={x.max && x.got / x.max >= 0.75 ? 'ok' : 'primary'} label={sectionTitle(x.s)} />
                <span className="w-16 shrink-0 text-end text-sm font-bold" dir="ltr">
                  {Math.round(x.got * 10) / 10}/{x.max}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}

      <SectionTitle>המלצות</SectionTitle>
      <div className="grid gap-2">
        {recs.length ? (
          recs.map((r) => (
            <Link key={r.to} to={r.to} className="card flex min-h-14 items-center justify-between p-3 font-semibold">
              <MixedText text={r.text} />
              <ArrowLeft className="h-5 w-5 text-muted" aria-hidden />
            </Link>
          ))
        ) : (
          <p className="card p-3">{t('בכל הנושאים {הגעת|הגעת|הגעתם} ל-75% ומעלה. כדאי לנסות מבחן נוסף כדי לוודא שהידע יציב.')}</p>
        )}
        {wrongCount > 0 && (
          <Link to={`/run/exam-mistakes?id=${id}`} className="btn btn-primary w-full">
            אימון מהטעויות במבחן ({wrongCount})
          </Link>
        )}
      </div>

      <SectionTitle
        action={
          <button type="button" className="text-sm font-semibold text-primary" onClick={() => setOnlyWrong((v) => !v)}>
            {onlyWrong ? 'הצגת כל השאלות' : 'רק שאלות לשיפור'}
          </button>
        }
      >
        תשובות והסברים
      </SectionTitle>
      <ol className="grid gap-3">
        {exam.questions.map((eq, k) => {
          const pq = res.perQuestion[k];
          if (onlyWrong && pq.got >= pq.max) return null;
          const a = attempt.answers[eq.key];
          const full = pq.got >= pq.max;
          const wr = eq.q.kind === 'write' && isAnswered(eq.q, a) ? checkSentence(String(a), eq.q.task, customAdjectives.map((x) => x.en)) : null;
          return (
            <li key={eq.key} className={`card border-s-4 p-4 ${full ? 'border-ok' : pq.got > 0 ? 'border-[#e8a33d]' : 'border-bad'}`}>
              <div className="flex items-center justify-between text-sm text-muted">
                <span>
                  {k + 1}. {sectionTitle(eq.section)}
                </span>
                <b dir="ltr">
                  {Math.round(pq.got * 100) / 100}/{pq.max}
                </b>
              </div>
              {eq.q.prompt && <p className="mt-1 text-sm">{t(eq.q.prompt)}</p>}
              {eq.q.stem && !eq.q.audioOnly && <En className="mt-1 block text-lg font-bold">{eq.q.stem.replace(/\n/g, ' ')}</En>}
              {eq.q.audioOnly && eq.q.audio && <p className="mt-1 text-sm text-muted">
                  מילה שהושמעה: <En className="text-lg font-bold text-ink">{eq.q.audio}</En>
                </p>}
              <p className="mt-2 text-sm">
                התשובה שלך: {isAnswered(eq.q, a) ? <En className={full ? 'text-ok' : 'text-bad'}>{answerText(eq.q, a)}</En> : <span className="text-muted">לא נענתה</span>}
              </p>
              {!full && (
                <p className="text-sm">
                  {eq.q.kind === 'write' ? 'משפט לדוגמה' : 'התשובה הנכונה'}: <En className="font-bold text-ok">{correctText(eq.q)}</En>
                </p>
              )}
              {wr && eq.q.kind === 'write' && <WriteAnalysis result={wr} task={eq.q.task} />}
              {!full && eq.q.explain && (
                <p className="mt-2 rounded-xl bg-soft/60 p-2 text-sm leading-relaxed">
                  <MixedText text={t(eq.q.explain)} />
                </p>
              )}
            </li>
          );
        })}
      </ol>
      {onlyWrong && wrongCount === 0 && <p className="card p-3 text-center">כל התשובות נכונות!</p>}

      <div className="mt-6 grid gap-3">
        <Link to="/exam" className="btn btn-soft w-full">
          <Clock className="h-5 w-5" aria-hidden /> למבחנים נוספים
        </Link>
        <Link to="/" className="btn btn-ghost w-full">
          לדף הבית
        </Link>
      </div>
    </div>
  );
}
