import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { BookOpen, ChevronLeft, Eye, EyeOff, Headphones, Lightbulb, Pause, Play, RotateCcw, X } from 'lucide-react';
import type { Passage, Question } from '../../types';
import { LISTENING_BY_ID, LISTENING_PRACTICE } from '../../data/listening';
import { READING_BY_ID, READING_PRACTICE, passageWords } from '../../data/reading';
import { VOCABULARY } from '../../data/vocabulary';
import { ADJECTIVES } from '../../data/adjectives';
import { PRONOUNS } from '../../data/pronouns';
import { useApp } from '../../hooks/useApp';
import { En, Page, ProgressBar, SectionTitle, Sheet, SpeakButton, StatusBadge, TopBar, Confetti } from '../../components/ui';
import { Illustration } from '../../components/illustrations/Illustration';
import { AudioCheck } from '../../components/AudioCheck';
import { passageItemId, passageQuestion } from '../../services/questionBank';
import { gradeAnswer, isAnswered } from '../../services/examEngine';
import { recordPassage, status } from '../../services/learningEngine';
import { hasEnglishVoice, loadVoices, speakScript, stop, ttsSupported, chime } from '../../services/audio';
import { markTaskDone } from '../../services/dailyPlan';
import { updateAchievements } from '../../services/achievements';
import { ChoiceView, OrderView, QuestionHeader, TypeView, type OptState } from '../runner/QuestionViews';
import { MixedText } from '../runner/Feedback';
import { seeded, shuffle } from '../../utils/text';
import { LessonEntry, LessonHelp } from '../lessons/LessonPlayer';

const LEVEL = { 1: 'רמה 1', 2: 'רמה 2', 3: 'רמה 3' } as const;

/* ------------------------------ lists ------------------------------ */

export function PassageList({ kind }: { kind: 'listening' | 'reading' }) {
  const { progress, t } = useApp();
  const [audioCheck, setAudioCheck] = useState(false);
  const list = kind === 'listening' ? LISTENING_PRACTICE : READING_PRACTICE;
  const title = kind === 'listening' ? t('{מקשיב ומבין|מקשיבה ומבינה|מקשיבים ומבינים}') : t('{קורא ומבין|קוראת ומבינה|קוראים ומבינים}');
  return (
    <>
      <TopBar title={title} />
      <Page>
        <div className="card mt-2 flex items-center gap-4 p-4">
          <Illustration name={kind === 'listening' ? 'track-listening' : 'track-reading'} className="h-16 w-16" />
          <p className="flex-1 text-sm leading-relaxed">
            {kind === 'listening'
              ? t('{הקשב|הקשיבי|הקשיבו} לקטע, ואז {ענה|עני|ענו} על השאלות. אפשר להאט, לשמוע שוב ולראות את הטקסט אחרי שעונים.')
              : t('{קרא|קראי|קראו} את הקטע ו{ענה|עני|ענו} על השאלות. אפשר ללחוץ על מילה כדי לראות מה היא אומרת.')}
          </p>
        </div>
        <LessonEntry topic={`/${kind}`} />
        {kind === 'listening' && (
          <button type="button" className="btn btn-soft mt-3 w-full" onClick={() => setAudioCheck(true)}>
            <Headphones className="h-5 w-5" aria-hidden /> בדיקת שמע ובחירת קול
          </button>
        )}
        <SectionTitle>{kind === 'listening' ? `${list.length} קטעי האזנה` : `${list.length} קטעי קריאה`}</SectionTitle>
        <ul className="grid gap-3">
          {list.map((p) => {
            const it = progress.items[passageItemId(p)];
            return (
              <li key={p.id}>
                <Link to={`/${kind}/${p.id}`} className="card flex min-h-20 items-center gap-3 p-3">
                  <Illustration name={p.illustration} className="h-16 w-16" />
                  <span className="min-w-0 flex-1">
                    <En className="block text-lg font-bold">{p.title}</En>
                    <span className="block text-sm text-muted">
                      {p.titleHe} · {p.format} · {LEVEL[p.level]} · {passageWords(p)} מילים
                    </span>
                    <span className="mt-1 flex items-center gap-2">
                      <StatusBadge status={status(it)} />
                      {it?.bestScore != null && <span className="text-xs text-muted">הכי טוב: {Math.round(it.bestScore * 100)}%</span>}
                    </span>
                  </span>
                  <ChevronLeft className="h-5 w-5 text-muted" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
        {kind === 'reading' && (
          <Link to="/phonics" className="card mt-4 flex min-h-14 items-center gap-2 p-4 text-sm font-semibold">
            <BookOpen className="h-5 w-5 text-primary" aria-hidden /> סודות הקריאה (רשות): AY · AI · EA · EE
          </Link>
        )}
      </Page>
      <Sheet open={audioCheck} onClose={() => setAudioCheck(false)} title="בדיקת שמע">
        <AudioCheck onDone={() => setAudioCheck(false)} />
      </Sheet>
    </>
  );
}

/* ------------------------------ word lookup (reading) ------------------------------ */

function lookup(raw: string): { en: string; he: string; required: boolean } | null {
  const w = raw.toLowerCase().replace(/[^a-z']/g, '').replace(/'s$/, '');
  if (!w) return null;
  const v = VOCABULARY.find((x) => x.en.toLowerCase() === w || x.en.toLowerCase() + 's' === w);
  if (v) return { en: v.en, he: v.he, required: true };
  const a = ADJECTIVES.find((x) => x.en === w);
  if (a) return { en: a.en, he: a.he, required: false };
  const p = PRONOUNS.find((x) => x.id.toLowerCase() === w);
  if (p) return { en: p.id, he: p.he, required: false };
  return { en: raw.replace(/[^A-Za-z']/g, ''), he: '', required: false };
}

/* ------------------------------ player ------------------------------ */

type Phase = 'answer' | 'wrong' | 'done';

export function PassagePlayer({ kind }: { kind: 'listening' | 'reading' }) {
  const { id = '' } = useParams();
  const passage = (kind === 'listening' ? LISTENING_BY_ID : READING_BY_ID)[id];
  if (!passage || passage.examOnly) {
    return (
      <>
        <TopBar title="לא נמצא" />
        <Page>
          <p className="mt-6 text-center text-muted">הקטע המבוקש לא נמצא.</p>
          <Link to={`/${kind}`} className="btn btn-primary mt-4 w-full">
            לרשימת הקטעים
          </Link>
        </Page>
      </>
    );
  }
  return <Player key={passage.id} passage={passage} />;
}

function Player({ passage }: { passage: Passage }) {
  const { t, profile, mutate, toast } = useApp();
  const nav = useNavigate();
  const [params] = useSearchParams();
  const listening = passage.kind === 'listening';
  const questions = useMemo(() => passage.questions.map((pq) => passageQuestion(passage, pq)), [passage]);
  const [qi, setQi] = useState(0);
  const [phase, setPhase] = useState<Phase>('answer');
  const [selected, setSelected] = useState<string[]>([]);
  const [text, setText] = useState('');
  const [orderVal, setOrderVal] = useState<number[]>([]);
  const [firstTry, setFirstTry] = useState<boolean[]>([]);
  const [hinted, setHinted] = useState(false);
  const [showText, setShowText] = useState(!listening);
  const [playing, setPlaying] = useState(false);
  const [lineOn, setLineOn] = useState(-1);
  const [plays, setPlays] = useState(0);
  const [rate, setRate] = useState<number>(profile?.settings.rate ?? 0.9);
  const [tab, setTab] = useState<'text' | 'q'>(listening ? 'q' : 'text');
  const [word, setWord] = useState<ReturnType<typeof lookup>>(null);
  const [finished, setFinished] = useState(false);
  const [highlight, setHighlight] = useState<number[]>([]);
  const q = questions[qi];
  const pq = passage.questions[qi];
  const optionOrder = useMemo(() => {
    if (q?.kind !== 'choice') return [];
    const ids = q.options.map((o) => o.id);
    // True/False keeps its natural order; others are shuffled deterministically
    return pq.type === 'tf' ? ids : shuffle(ids, seeded(qi * 13 + passage.id.length));
  }, [q, pq, qi, passage.id]);

  useEffect(() => () => stop(), []);

  const play = async () => {
    if (playing) {
      stop();
      setPlaying(false);
      setLineOn(-1);
      return;
    }
    if (!ttsSupported()) {
      toast('ההשמעה אינה זמינה בדפדפן הזה. אפשר להציג את הטקסט ולקרוא אותו.', 'info');
      setShowText(true);
      return;
    }
    setPlaying(true);
    await loadVoices();
    if (!hasEnglishVoice()) {
      setPlaying(false);
      toast('לא נמצא קול באנגלית במכשיר. אפשר להציג את הטקסט במקום.', 'info');
      return;
    }
    const ok = await speakScript(passage.lines, rate, setLineOn);
    setPlaying(false);
    setLineOn(-1);
    if (ok) setPlays((n) => n + 1);
  };

  const answerValue = (): unknown => {
    if (!q) return null;
    if (q.kind === 'choice') return selected;
    if (q.kind === 'type') return text;
    if (q.kind === 'order') return orderVal.map((i) => q.tokens[i]);
    return null;
  };

  const submit = () => {
    const val = answerValue();
    if (!isAnswered(q, val)) return;
    const ok = gradeAnswer(q, val) === 1;
    chime(ok ? 'success' : 'error');
    if (phase === 'answer') setFirstTry((f) => [...f, ok]);
    if (ok) {
      setPhase('done');
      setHighlight(pq.evidence);
    } else if (phase === 'answer') {
      setPhase('wrong');
      setHighlight(pq.evidence);
      if (!listening) setTab('text');
    } else {
      setPhase('done');
    }
  };

  const next = () => {
    stop();
    setHighlight([]);
    setSelected([]);
    setText('');
    setOrderVal([]);
    setPhase('answer');
    if (qi + 1 >= questions.length) finish();
    else {
      setQi(qi + 1);
      if (!listening) setTab(window.innerWidth >= 1024 ? 'text' : 'q');
    }
  };

  const finish = () => {
    const score = firstTry.filter(Boolean).length / questions.length;
    const now = Date.now();
    mutate((p) => {
      recordPassage(p, passageItemId(passage), score, hinted, now, questions.length);
      p.totalAnswered += questions.length;
      p.totalCorrect += firstTry.filter(Boolean).length;
      p.xp += firstTry.filter(Boolean).length * 10 + (questions.length - firstTry.filter(Boolean).length) * 3;
      p.stars += score >= 0.8 ? 3 : score >= 0.5 ? 2 : 1;
      markTaskDone(p, params.get('task'), now);
      updateAchievements(p, now);
    });
    chime('complete');
    setFinished(true);
  };

  if (finished) {
    const right = firstTry.filter(Boolean).length;
    const score = right / questions.length;
    return (
      <div className="mx-auto flex min-h-dvh max-w-2xl flex-col items-center gap-4 px-4 pt-10 text-center safe-top">
        <Confetti show={score >= 0.8} />
        <Illustration name={passage.illustration} className="h-28 w-28" />
        <h1 className="text-2xl font-extrabold">{score >= 0.8 ? t('{עבודה|עבודה|עבודה} מצוינת!') : t('{סיימת|סיימת|סיימתם} את הקטע!')}</h1>
        <p className="text-lg">
          {right} מתוך {questions.length} נכונות בניסיון הראשון
        </p>
        <p className="text-muted">
          {score >= 0.8
            ? 'הבנת את הקטע היטב. כדאי לחזור אליו שוב בעוד יום כדי לבסס.'
            : listening
              ? 'כדאי להקשיב שוב, הפעם במהירות איטית, ולחפש את המילים מהשאלות.'
              : 'כדאי לקרוא שוב ולחפש בטקסט מילה מתוך כל שאלה.'}
        </p>
        {hinted && <p className="text-sm text-muted">השתמשת בעזרה (הצגת טקסט) – זה מצוין ללמידה, אבל לא נספר כהצלחה עצמאית.</p>}
        <SectionTitle>הטקסט המלא</SectionTitle>
        <TranscriptView passage={passage} highlight={[]} showHe onWord={undefined} />
        <div className="safe-bottom grid w-full gap-3 py-4">
          <button type="button" className="btn btn-primary" onClick={() => nav(`/${passage.kind}`, { replace: true })}>
            לקטע הבא
          </button>
          <button
            type="button"
            className="btn btn-soft"
            onClick={() => {
              setFinished(false);
              setQi(0);
              setFirstTry([]);
              setHinted(false);
              setShowText(!listening);
              setPlays(0);
            }}
          >
            <RotateCcw className="h-5 w-5" aria-hidden /> לנסות שוב
          </button>
        </div>
      </div>
    );
  }

  const textPanel = (
    <section className={`${tab === 'text' ? '' : 'hidden'} lg:block`} aria-label="הטקסט">
      {listening ? (
        <div className="card flex flex-col items-center gap-3 p-4">
          <Illustration name={passage.illustration} className="h-24 w-24" />
          <button type="button" className="grid h-20 w-20 place-items-center rounded-full bg-primary text-white shadow-lg active:scale-95" onClick={play} aria-label={playing ? 'עצירה' : 'השמעת הקטע'}>
            {playing ? <Pause className="h-9 w-9" aria-hidden /> : <Play className="h-9 w-9 translate-x-[-2px]" aria-hidden />}
          </button>
          <p className="text-sm text-muted">{plays === 0 ? t('{לחץ|לחצי|לחצו} כדי להקשיב') : `הושמע ${plays} ${plays === 1 ? 'פעם' : 'פעמים'} · אפשר להקשיב שוב`}</p>
          <div className="flex gap-2" role="group" aria-label="מהירות">
            {[0.75, 0.9, 1].map((r) => (
              <button key={r} type="button" className="chip !min-h-11 !px-4" data-on={rate === r} onClick={() => setRate(r)} aria-pressed={rate === r}>
                {r === 0.75 ? 'איטי' : r === 0.9 ? 'רגיל' : 'מהיר'}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn btn-ghost !min-h-11 text-sm"
            onClick={() => {
              if (!showText) setHinted(true);
              setShowText((s) => !s);
            }}
          >
            {showText ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
            {showText ? 'הסתרת הטקסט' : 'הצגת הטקסט (עזרה)'}
          </button>
          {showText && <TranscriptView passage={passage} highlight={highlight} active={lineOn} showHe={false} />}
          {!showText && highlight.length > 0 && phase !== 'answer' && <TranscriptView passage={passage} highlight={highlight} only={highlight} showHe />}
        </div>
      ) : (
        <div className="card p-4">
          <div className="mb-2 flex items-center gap-3">
            <Illustration name={passage.illustration} className="h-14 w-14" />
            <En className="flex-1 text-xl font-bold">{passage.title}</En>
            <SpeakButton text={passage.lines.map((l) => l.text).join(' ')} size="sm" label="הקראת כל הקטע" />
          </div>
          <TranscriptView passage={passage} highlight={highlight} showHe={false} onWord={(w) => setWord(lookup(w))} sentenceAudio />
          <p className="mt-2 text-xs text-muted">{t('{לחץ|לחצי|לחצו} על מילה כדי לראות מה היא אומרת.')}</p>
        </div>
      )}
    </section>
  );

  const qState = phase === 'done' ? 'correct' : undefined;
  const states: Record<string, OptState> = {};
  if (q.kind === 'choice') {
    for (const id of selected) states[id] = phase === 'answer' ? 'selected' : q.correct.includes(id) ? 'correct' : 'wrong';
    if (phase === 'done') for (const c of q.correct) states[c] = 'correct';
  }

  const questionPanel = (
    <section className={`${tab === 'q' ? '' : 'hidden'} lg:block`} aria-label="שאלה">
      <div className="card p-4">
        <p className="mb-2 text-sm font-semibold text-muted">
          שאלה {qi + 1} מתוך {questions.length}
        </p>
        <QuestionHeader q={q as Question} />
        <div className="mt-4">
          {q.kind === 'choice' && (
            <ChoiceView
              q={q}
              order={optionOrder}
              states={states}
              disabled={phase === 'done'}
              onPick={(oid) => {
                if (phase === 'done') return;
                if (q.correct.length > 1) setSelected((s) => (s.includes(oid) ? s.filter((x) => x !== oid) : [...s, oid]));
                else setSelected([oid]);
              }}
            />
          )}
          {q.kind === 'type' && <TypeView q={q} value={text} onChange={setText} onSubmit={submit} disabled={phase === 'done'} state={qState} />}
          {q.kind === 'order' && (
            <OrderView
              q={q}
              value={phase === 'done' ? q.answers[0].map((tk) => q.tokens.indexOf(tk)) : orderVal}
              onChange={setOrderVal}
              disabled={phase === 'done'}
              state={qState}
            />
          )}
        </div>
        {phase !== 'answer' && (
          <div className={`anim-rise mt-4 rounded-2xl p-3 ${phase === 'done' && firstTry[qi] ? 'bg-ok-soft' : 'bg-warn-soft'}`} role="status">
            <p className="font-bold">{phase === 'done' ? (firstTry[qi] ? 'נכון!' : 'עכשיו זה נכון. כל הכבוד על הניסיון השני!') : t('כמעט. {חפש|חפשי|חפשו} את התשובה במשפט המסומן.')}</p>
            <p className="mt-1 leading-relaxed">
              <MixedText text={t(pq.explainHe)} />
            </p>
            {phase === 'done' && q.kind === 'type' && !firstTry[qi] && (
              <p className="mt-1">
                תשובה אפשרית: <En className="font-bold">{q.answers[0]}</En>
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );

  const canSubmit = isAnswered(q, answerValue());

  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-4 safe-top">
      <div className="flex items-center gap-3 py-3">
        <button type="button" className="btn btn-ghost !min-h-12 !w-12 !p-0" onClick={() => nav(-1)} aria-label="יציאה">
          <X className="h-6 w-6" aria-hidden />
        </button>
        <ProgressBar value={(qi + (phase === 'done' ? 1 : 0)) / questions.length} tone="ribbon" label="התקדמות" />
        <span className="text-sm font-semibold text-muted">
          {qi + 1}/{questions.length}
        </span>
      </div>
      <h1 className="sr-only">{passage.title}</h1>
      <div className="mb-3 flex justify-center">
        <LessonHelp lessonId={listening ? 'listening' : 'reading'} />
      </div>
      <div className="mb-3 grid grid-cols-2 gap-1 rounded-full bg-[#ebe8f5] p-1 lg:hidden" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'text'} className={`min-h-11 rounded-full font-semibold ${tab === 'text' ? 'bg-white text-primary shadow' : 'text-muted'}`} onClick={() => setTab('text')}>
          {listening ? 'האזנה' : 'הטקסט'}
        </button>
        <button type="button" role="tab" aria-selected={tab === 'q'} className={`min-h-11 rounded-full font-semibold ${tab === 'q' ? 'bg-white text-primary shadow' : 'text-muted'}`} onClick={() => setTab('q')}>
          השאלה
        </button>
      </div>
      {listening && tab === 'q' && (
        <div className="mb-3 flex items-center gap-2 lg:hidden">
          <button type="button" className="btn btn-soft flex-1 !min-h-12" onClick={play}>
            {playing ? <Pause className="h-5 w-5" aria-hidden /> : <Play className="h-5 w-5" aria-hidden />}
            {playing ? 'עצירה' : plays ? 'להקשיב שוב' : 'להקשיב לקטע'}
          </button>
        </div>
      )}
      <div className="grid gap-4 lg:grid-cols-2">
        {textPanel}
        {questionPanel}
      </div>
      <div className="safe-bottom sticky bottom-0 mt-auto bg-gradient-to-t from-bg via-bg to-transparent py-4">
        {phase === 'done' ? (
          <button type="button" className="btn btn-primary w-full" onClick={next}>
            {qi + 1 >= questions.length ? 'סיום' : 'לשאלה הבאה'}
          </button>
        ) : (
          <div className="flex gap-2">
            {phase === 'wrong' && (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setHinted(true);
                  setPhase('done');
                  if (q.kind === 'choice') setSelected(q.correct);
                }}
              >
                <Lightbulb className="h-5 w-5" aria-hidden /> הצגת התשובה
              </button>
            )}
            <button type="button" className="btn btn-primary flex-1" disabled={!canSubmit} onClick={submit}>
              {phase === 'wrong' ? 'לנסות שוב' : 'בדיקה'}
            </button>
          </div>
        )}
      </div>
      <Sheet open={!!word} onClose={() => setWord(null)} title={word ? <En>{word.en}</En> : ''}>
        {word && (
          <div className="flex items-center gap-3">
            <div className="flex-1">
              {word.he ? <p className="text-xl font-bold">{word.he}</p> : <p className="text-muted">המילה הזאת לא ברשימת המילים של המבחן. נסו להבין אותה מתוך המשפט.</p>}
              {word.required && <p className="text-sm text-ok">מילה מרשימת המילים למבחן</p>}
            </div>
            <SpeakButton text={word.en} label={`השמעת ${word.en}`} />
          </div>
        )}
      </Sheet>
    </div>
  );
}

function TranscriptView({
  passage,
  highlight,
  active = -1,
  only,
  showHe,
  onWord,
  sentenceAudio,
}: {
  passage: Passage;
  highlight: number[];
  active?: number;
  only?: number[];
  showHe: boolean;
  onWord?: (w: string) => void;
  sentenceAudio?: boolean;
}) {
  const lines = passage.lines.map((l, i) => ({ ...l, i })).filter((l) => !only || only.includes(l.i));
  return (
    <div className="flex w-full flex-col gap-1 text-start">
      {lines.map((l) => {
        const hl = highlight.includes(l.i);
        return (
          <div key={l.i} className={`rounded-xl px-2 py-1 transition ${hl ? 'bg-[#fff3bf] ring-2 ring-[#f2c94c]' : active === l.i ? 'bg-soft' : ''}`}>
            <div className="flex items-start gap-2" dir="ltr">
              <p lang="en" className="font-learn flex-1 text-lg leading-relaxed">
                {l.speaker && <b className="me-1 text-primary">{l.speaker}:</b>}
                {onWord
                  ? l.text.split(/(\s+)/).map((w, j) =>
                      /\s/.test(w) ? (
                        w
                      ) : (
                        <button key={j} type="button" className="rounded hover:bg-soft focus-visible:bg-soft" onClick={() => onWord(w)}>
                          {w}
                        </button>
                      ),
                    )
                  : l.text}
              </p>
              {sentenceAudio && <SpeakButton text={l.text} size="sm" label="השמעת המשפט" className="!h-10 !w-10" />}
            </div>
            {(showHe || hl) && <p className="text-sm text-muted">{l.he}</p>}
          </div>
        );
      })}
    </div>
  );
}
