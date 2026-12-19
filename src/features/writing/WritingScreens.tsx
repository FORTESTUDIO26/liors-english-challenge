import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, PenLine } from 'lucide-react';
import type { BeVerb, WritingTask } from '../../types';
import { ADJECTIVES } from '../../data/adjectives';
import { WRITING_UNITS } from '../../data/writing';
import { useApp } from '../../hooks/useApp';
import { En, Page, SectionTitle, Sheet, SpeakButton, StatusBadge, TopBar } from '../../components/ui';
import { Illustration } from '../../components/illustrations/Illustration';
import { status, recordAnswer } from '../../services/learningEngine';
import { checkSentence, type CheckResult } from '../../services/writingChecker';
import { MixedText, WriteAnalysis } from '../runner/Feedback';
import { WriteView } from '../runner/QuestionViews';
import { chime } from '../../services/audio';
import { LessonEntry } from '../lessons/LessonPlayer';

const PARTS = [
  {
    key: 'who',
    title: 'מי?',
    sample: 'She',
    cls: 'bg-soft',
    explain: 'החלק הראשון: על מי מדברים? כינוי גוף (I, You, He, She, It, We, They) או שם. תמיד מתחילים באות גדולה.',
  },
  {
    key: 'verb',
    title: 'am / is / are',
    sample: 'is',
    cls: 'bg-[#f2f0fa]',
    explain: 'החלק השני: הפועל. I → am. He / She / It → is. You / We / They → are. במשפט שלילה מוסיפים not אחריו.',
  },
  {
    key: 'desc',
    title: 'תיאור',
    sample: 'happy.',
    cls: 'bg-mint',
    explain: 'החלק השלישי: מילת תיאור – איך מרגישים או איך נראים (happy, tired, cold…). בסוף שמים נקודה.',
  },
];

const STAGES = [
  { title: 'בוחרים "מי?"', desc: 'כינוי הגוף המתאים', to: '/run/pronouns' },
  { title: 'בוחרים am / is / are', desc: 'הפועל המתאים לכל כינוי', to: '/run/tobe?focus=aff&modes=fill' },
  { title: 'מסדרים מילים למשפט', desc: 'מי? → פועל → תיאור', to: '/run/tobe?modes=order,neg-order' },
  { title: 'מתרגמים משפט קצר', desc: 'מעברית לאנגלית', to: '/run/writing?level=1' },
  { title: 'כותבים לפי תמונה', desc: 'מה רואים בתמונה?', to: '/run/writing?level=2' },
  { title: 'כותבים משפטי שלילה', desc: 'עם not', to: '/run/writing?level=3' },
  { title: 'מתקנים טעויות', desc: 'מוצאים מה לא נכון', to: '/run/tobe?modes=fix' },
  { title: 'כתיבה חופשית', desc: 'בוחרים מי ותיאור, וכותבים לבד', to: '/writing/free' },
];

export function WritingHome() {
  const { t, progress, customAdjectives } = useApp();
  const [part, setPart] = useState<(typeof PARTS)[number] | null>(null);
  const core = ADJECTIVES.filter((a) => a.core);
  const more = [...ADJECTIVES.filter((a) => !a.core), ...customAdjectives];
  return (
    <>
      <TopBar title="כתיבת משפטי תיאור" />
      <Page>
        <LessonEntry topic="/writing" />
        <div className="card mt-2 p-4">
          <p className="leading-relaxed">{t('כל משפט תיאור בנוי משלושה חלקים. {לחץ|לחצי|לחצו} על חלק כדי לקבל הסבר:')}</p>
          <div className="mt-3 grid grid-cols-3 gap-2" dir="ltr">
            {PARTS.map((p) => (
              <button key={p.key} type="button" onClick={() => setPart(p)} className={`flex min-h-24 flex-col items-center justify-center gap-1 rounded-2xl ${p.cls} p-2 active:scale-95`}>
                <span className="font-he text-sm font-bold" dir="rtl">
                  {p.title}
                </span>
                <span className="font-en text-2xl font-extrabold text-primary">{p.sample}</span>
              </button>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-center gap-2">
            <En className="text-xl font-bold">She is happy.</En>
            <SpeakButton text="She is happy." size="sm" />
          </div>
          <p className="mt-1 text-center text-sm text-muted">
            ובשלילה: <En>She is not happy.</En>
          </p>
        </div>

        <SectionTitle>מילות תיאור מהספר (עמוד 13)</SectionTitle>
        <AdjGrid list={core} />
        <SectionTitle>מילות תיאור נוספות לתרגול</SectionTitle>
        <p className="-mt-1 mb-2 text-xs text-muted">רשימה מוצעת שעדיין לא אומתה מול המחברת. אפשר לערוך אותה ממסך ההורים.</p>
        <AdjGrid list={more} />

        <SectionTitle>8 שלבי תרגול</SectionTitle>
        <ol className="grid gap-2">
          {STAGES.map((s, i) => (
            <li key={s.to}>
              <Link to={s.to} className="card flex min-h-16 items-center gap-3 p-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary font-bold text-white">{i + 1}</span>
                <span className="flex-1">
                  <span className="block font-bold">
                    <MixedText text={s.title} />
                  </span>
                  <span className="block text-sm text-muted">
                    <MixedText text={s.desc} />
                  </span>
                </span>
                <ChevronLeft className="h-5 w-5 text-muted" aria-hidden />
              </Link>
            </li>
          ))}
        </ol>

        <SectionTitle>ההתקדמות שלך</SectionTitle>
        <ul className="card grid grid-cols-2 gap-2 p-3 text-sm">
          {WRITING_UNITS.map((u) => (
            <li key={u} className="flex items-center justify-between gap-1">
              <En>{u.replace('write:aff:', '+ ').replace('write:neg:', '− ')}</En>
              <StatusBadge status={status(progress.items[u])} />
            </li>
          ))}
        </ul>
      </Page>
      <Sheet open={!!part} onClose={() => setPart(null)} title={part?.title ?? ''}>
        {part && (
          <p className="text-lg leading-relaxed">
            <MixedText text={part.explain} />
          </p>
        )}
      </Sheet>
    </>
  );
}

function AdjGrid({ list }: { list: { en: string; he: string; heF?: string; mood?: string }[] }) {
  const { profile } = useApp();
  const fem = profile?.gender === 'f';
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {list.map((a) => (
        <li key={a.en} className="card flex items-center gap-2 p-2">
          {a.mood && ['happy', 'sad', 'tired', 'hungry', 'cold', 'wet', 'angry', 'thirsty', 'funny'].includes(a.mood) ? (
            <Illustration name={`kid-${fem ? 'she' : 'he'}-${a.mood}`} className="h-12 w-12" />
          ) : (
            <span className="h-12 w-1" />
          )}
          <span className="min-w-0 flex-1">
            <En className="block text-lg font-bold">{a.en}</En>
            <span className="block truncate text-xs text-muted">{fem && a.heF ? a.heF : a.he}</span>
          </span>
          <SpeakButton text={a.en} size="sm" label={`השמעת ${a.en}`} />
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------ free writing ------------------------------ */

const WHO: { en: string; he: string; verb: BeVerb; subjects: string[] }[] = [
  { en: 'I', he: 'אני', verb: 'am', subjects: ['i'] },
  { en: 'You', he: 'את/ה, אתם', verb: 'are', subjects: ['you'] },
  { en: 'He', he: 'הוא', verb: 'is', subjects: ['he'] },
  { en: 'She', he: 'היא', verb: 'is', subjects: ['she'] },
  { en: 'It', he: 'זה', verb: 'is', subjects: ['it'] },
  { en: 'We', he: 'אנחנו', verb: 'are', subjects: ['we'] },
  { en: 'They', he: 'הם, הן', verb: 'are', subjects: ['they'] },
];

export function FreeWriting() {
  const { t, customAdjectives, mutate } = useApp();
  const adjs = useMemo(() => [...ADJECTIVES, ...customAdjectives], [customAdjectives]);
  const [who, setWho] = useState(WHO[3]);
  const [adj, setAdj] = useState('happy');
  const [neg, setNeg] = useState(false);
  const [text, setText] = useState('');
  const [result, setResult] = useState<CheckResult | null>(null);
  const task: WritingTask = {
    id: 'free',
    promptHe: '',
    subjects: who.subjects,
    verb: who.verb,
    negative: neg,
    adjectives: [adj],
    model: `${who.en} ${who.verb}${neg ? ' not' : ''} ${adj}.`,
    level: neg ? 3 : 1,
  };
  const reset = () => {
    setResult(null);
    setText('');
  };
  const check = () => {
    if (!text.trim()) return;
    const r = checkSentence(text, task, customAdjectives.map((a) => a.en));
    setResult(r);
    chime(r.ok ? 'success' : 'error');
    if (!r.uncertain) {
      mutate((p) =>
        recordAnswer(p, { itemId: `write:${neg ? 'neg' : 'aff'}:${who.verb}`, correct: r.ok, firstTry: true, hinted: false, mode: 'write-free', questionId: 'free', answerLabel: text, now: Date.now() }),
      );
    }
  };
  return (
    <>
      <TopBar title="כתיבה חופשית" />
      <Page>
        <p className="mt-2 text-muted">{t('{בחר|בחרי|בחרו} מי ותיאור, ואז {כתוב|כתבי|כתבו} את המשפט לבד.')}</p>
        <SectionTitle>1. מי?</SectionTitle>
        <div className="flex flex-wrap gap-2" dir="ltr">
          {WHO.map((w) => (
            <button key={w.en} type="button" className="option !min-h-12 !w-auto !px-4" data-state={who.en === w.en ? 'selected' : undefined} onClick={() => (setWho(w), reset())}>
              <En className="text-lg">{w.en}</En>
            </button>
          ))}
        </div>
        <SectionTitle>2. חיוב או שלילה?</SectionTitle>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" className="option justify-center" data-state={!neg ? 'selected' : undefined} onClick={() => (setNeg(false), reset())}>
            חיוב
          </button>
          <button type="button" className="option justify-center" data-state={neg ? 'selected' : undefined} onClick={() => (setNeg(true), reset())}>
            <span>
              שלילה (<En>not</En>)
            </span>
          </button>
        </div>
        <SectionTitle>3. תיאור</SectionTitle>
        <div className="flex flex-wrap gap-2" dir="ltr">
          {adjs.map((a) => (
            <button key={a.en} type="button" className="option !min-h-12 !w-auto !px-3" data-state={adj === a.en ? 'selected' : undefined} onClick={() => (setAdj(a.en), reset())}>
              <En>{a.en}</En>
            </button>
          ))}
        </div>
        <SectionTitle>4. {t('{כתוב|כתבי|כתבו} את המשפט')}</SectionTitle>
        <WriteView
          q={{ id: 'free', kind: 'write', skill: 'writing', itemId: 'free', mode: 'free', prompt: '', task }}
          value={text}
          onChange={(v) => {
            setText(v);
            setResult(null);
          }}
          onSubmit={check}
          scaffold
        />
        <button type="button" className="btn btn-primary mt-3 w-full" onClick={check} disabled={!text.trim()}>
          <PenLine className="h-5 w-5" aria-hidden /> בדיקה
        </button>
        {result && (
          <div className={`card anim-rise mt-4 p-4 ${result.ok ? 'border-2 border-ok' : ''}`} role="status">
            <p className="text-lg font-bold">{result.ok ? (result.perfect ? 'מצוין! המשפט נכון.' : 'כמעט מושלם!') : 'בואו נבדוק יחד:'}</p>
            <ul className="mt-2 space-y-1">
              {result.feedback.map((f) => (
                <li key={f}>
                  <MixedText text={t(f)} />
                </li>
              ))}
            </ul>
            <WriteAnalysis result={result} task={task} />
            {result.uncertain && <p className="mt-2 text-sm text-muted">לא הייתי בטוח בבדיקה – השוו למשפט לדוגמה.</p>}
            <p className="mt-3 text-sm text-muted">
              משפט לדוגמה: <En className="font-bold text-ink">{task.model}</En>
            </p>
          </div>
        )}
      </Page>
    </>
  );
}
