import { useEffect, useState, type ReactNode } from 'react';
import { ArrowDown, Check, ChevronLeft, Circle, Lightbulb, RotateCcw, Square, Triangle, X } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { En, SpeakButton } from '../../components/ui';
import { MixedText } from '../runner/Feedback';
import { Mascot } from '../../components/illustrations/Mascot';
import { chime } from '../../services/audio';
import { ADJECTIVES, PICTURE_ADJECTIVES, type Adjective } from '../../data/adjectives';
import { VOCABULARY } from '../../data/vocabulary';
import { LessonArt } from './LessonArt';
import { USAGE_NOTES } from './content/vocab';
import type { Be, Block, BuildSlot, QuizBlock } from './model';

/* ------------------------------ shared bits ------------------------------ */

const VERB_CLS: Record<Be, string> = { am: 'bg-am-soft text-am', is: 'bg-is-soft text-is', are: 'bg-are-soft text-are' };
const VERB_ICON: Record<Be, ReactNode> = {
  am: <Circle className="h-5 w-5" aria-hidden />,
  is: <Triangle className="h-5 w-5" aria-hidden />,
  are: <Square className="h-5 w-5" aria-hidden />,
};

function useSound() {
  const { profile } = useApp();
  return (kind: 'success' | 'error') => {
    if (profile?.settings.sound !== false) chime(kind);
  };
}

function esc(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** English text with highlighted words and (optionally) coloured am / is / are / not */
export function Marked({ text, mark = [], verbs = false }: { text: string; mark?: string[]; verbs?: boolean }) {
  const pats = [...mark]
    .sort((a, b) => b.length - a.length)
    .map((m) => (m.length > 1 && /^[A-Za-z]/.test(m) && /[A-Za-z]$/.test(m) ? `(?<![A-Za-z])${esc(m)}(?![A-Za-z])` : esc(m)));
  if (verbs) pats.push('(?<![A-Za-z\'])(?:am|is|are|not)(?![A-Za-z\'])');
  if (!pats.length) return <>{text}</>;
  const re = new RegExp(`(${pats.join('|')})`, 'g');
  const parts = text.split(re);
  return (
    <>
      {parts.map((p, i) => {
        if (i % 2 === 0) return <span key={i}>{p}</span>;
        if (mark.includes(p)) return <mark key={i} className="rounded-md bg-soft-2 px-0.5 font-extrabold text-primary-ink">{p}</mark>;
        if (p === 'not') return <span key={i} className="rounded-md bg-bad-soft px-1 font-extrabold text-bad">not</span>;
        if (p === 'am' || p === 'is' || p === 'are') return <span key={i} className={`rounded-md px-1 font-extrabold ${VERB_CLS[p]}`}>{p}</span>;
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

function HeMarked({ line, mark = [] }: { line: string; mark?: string[] }) {
  if (!mark.length) return <>{line}</>;
  const re = new RegExp(`(${mark.map(esc).join('|')})`, 'g');
  return (
    <>
      {line.split(re).map((p, i) =>
        mark.includes(p) ? (
          <mark key={i} className="anim-pop inline-block rounded-md bg-soft-2 px-1 font-extrabold text-primary-ink">
            {p}
          </mark>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

/** one English sentence: text + audio (+ Hebrew) */
function SentenceRow({ text, he, mark, verbs, big }: { text: string; he?: string; mark?: string[]; verbs?: boolean; big?: boolean }) {
  const { t } = useApp();
  return (
    <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <p dir="ltr" lang="en" className={`font-en text-start ${big ? 'en-big' : 'text-xl font-bold'}`}>
          <Marked text={text} mark={mark} verbs={verbs} />
        </p>
        {he && <p className="text-sm text-muted">{t(he)}</p>}
      </div>
      <SpeakButton text={text} size="sm" label={`השמעה: ${text}`} />
    </div>
  );
}

function Explain({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <div className={`anim-rise flex items-start gap-2 rounded-2xl p-3 ${ok ? 'bg-ok-soft text-ok' : 'bg-warn-soft text-warn'}`} role="status">
      {ok ? <Check className="mt-0.5 h-5 w-5 shrink-0" aria-hidden /> : <Lightbulb className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />}
      <div className="min-w-0 flex-1 font-semibold leading-relaxed text-ink">{children}</div>
    </div>
  );
}

const ART_SIZE = { sm: 'h-20 w-20', md: 'h-28 w-28', lg: 'h-36 w-36' };

/* ------------------------------ animations ------------------------------ */

/** runs a short show automatically once, and again on "שוב" */
function useShow(delay = 900): [boolean, () => void] {
  const [run, setRun] = useState(0);
  const [on, setOn] = useState(false);
  useEffect(() => {
    setOn(false);
    const id = window.setTimeout(() => setOn(true), delay);
    return () => window.clearTimeout(id);
  }, [run, delay]);
  return [on, () => setRun((n) => n + 1)];
}

function ReplayButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="btn btn-ghost !min-h-11 text-sm" onClick={onClick}>
      <RotateCcw className="h-4 w-4" aria-hidden /> שוב
    </button>
  );
}

function SwapBlock({ from, word, by, he, verbs }: { from: string; word: string; by: string; he?: string; verbs?: boolean }) {
  const { t } = useApp();
  const [on, replay] = useShow();
  const i = from.indexOf(word);
  const before = from.slice(0, i);
  const after = from.slice(i + word.length);
  const result = before + by + after;
  return (
    <div className="card flex flex-col items-center gap-2 p-4">
      <div className="flex items-center gap-2">
        <p dir="ltr" lang="en" className="font-en text-xl font-bold">
          {before}
          <span className={`rounded-md px-1 transition ${on ? 'bg-bad-soft text-bad line-through opacity-70' : 'bg-soft-2 text-primary-ink'}`}>{word}</span>
          <Marked text={after} verbs={verbs} />
        </p>
        <SpeakButton text={from} size="sm" label={`השמעה: ${from}`} />
      </div>
      <ArrowDown className={`h-6 w-6 text-accent transition ${on ? 'opacity-100' : 'opacity-30'}`} aria-hidden />
      <div className={`flex items-center gap-2 ${on ? '' : 'invisible'}`} aria-hidden={!on}>
        <p dir="ltr" lang="en" className="font-en text-2xl font-extrabold">
          {before}
          {on && <span className="anim-pop inline-block rounded-md bg-soft px-1 text-primary">{by}</span>}
          <Marked text={after} verbs={verbs} />
        </p>
        <SpeakButton text={result} size="sm" label={`השמעה: ${result}`} />
      </div>
      {he && <p className="text-center text-sm text-muted">{t(he)}</p>}
      <ReplayButton onClick={replay} />
    </div>
  );
}

function InsertBlock({ words, at, word, he, wrongFirst, verbs }: { words: string[]; at: number; word: string; he?: string; wrongFirst?: boolean; verbs?: boolean }) {
  const { t } = useApp();
  const [on, replay] = useShow(1100);
  const result = [...words.slice(0, at), word, ...words.slice(at)].join(' ');
  return (
    <div className="card flex flex-col items-center gap-3 p-4">
      {wrongFirst && (
        <p className="flex items-center gap-2 text-bad" dir="ltr">
          <X className="h-5 w-5" aria-hidden />
          <span className="font-en text-xl font-bold">{words.join(' ')}</span>
        </p>
      )}
      <p dir="ltr" lang="en" className="font-en flex flex-wrap items-center justify-center gap-x-2 text-2xl font-extrabold">
        {words.slice(0, at).map((w, i) => (
          <span key={`a${i}`}>
            <Marked text={w} verbs={verbs} />
          </span>
        ))}
        {on ? (
          <span className={`anim-pop inline-block rounded-lg px-1.5 ${word === 'not' ? 'bg-bad-soft text-bad' : word in VERB_CLS ? VERB_CLS[word as Be] : 'bg-soft text-primary'}`}>{word}</span>
        ) : (
          <span className="inline-block h-8 w-10 rounded-lg border-2 border-dashed border-accent" aria-label="מקום ריק" />
        )}
        {words.slice(at).map((w, i) => (
          <span key={`b${i}`}>
            <Marked text={w} verbs={verbs} />
          </span>
        ))}
      </p>
      {on && (
        <p className="anim-rise flex items-center gap-2 text-ok">
          <Check className="h-5 w-5" aria-hidden /> <En className="text-lg font-bold">{result}</En>
          <SpeakButton text={result} size="sm" label={`השמעה: ${result}`} />
        </p>
      )}
      {he && <p className="text-sm text-muted">{t(he)}</p>}
      <ReplayButton onClick={replay} />
    </div>
  );
}

function PlaceBlock({ words, word, at, why, he, verbs }: { words: string[]; word: string; at: number; why: string; he?: string; verbs?: boolean }) {
  const { t } = useApp();
  const sound = useSound();
  const [picked, setPicked] = useState<number | null>(null);
  const [tries, setTries] = useState<number[]>([]);
  const done = picked === at;
  const result = [...words.slice(0, at), word, ...words.slice(at)].join(' ');
  const gap = (i: number) => {
    if (done) return null;
    const wrong = tries.includes(i);
    return (
      <button
        key={`g${i}`}
        type="button"
        className={`grid h-11 w-11 place-items-center rounded-full border-2 border-dashed font-sans text-lg font-bold transition active:scale-95 ${wrong ? 'anim-shake border-bad text-bad' : 'border-accent text-accent'}`}
        aria-label={`להכניס את ${word} כאן (מקום ${i + 1})`}
        onClick={() => {
          setPicked(i);
          if (i === at) sound('success');
          else {
            sound('error');
            setTries((x) => [...x, i]);
          }
        }}
      >
        +
      </button>
    );
  };
  return (
    <div className="card flex flex-col items-center gap-3 p-4">
      <p className="text-sm font-semibold text-muted">
        המילה להכנסה: <En className="rounded-md bg-bad-soft px-1.5 font-extrabold text-bad">{word}</En>
      </p>
      <div dir="ltr" lang="en" className="font-en flex flex-wrap items-center justify-center gap-2 text-2xl font-extrabold">
        {done ? (
          <span className="anim-pop">
            <Marked text={result} verbs={verbs} />
          </span>
        ) : (
          <>
            {words.map((w, i) => (
              <span key={w + i} className="contents">
                {gap(i)}
                <span>
                  <Marked text={w} verbs={verbs} />
                </span>
              </span>
            ))}
          </>
        )}
      </div>
      {done && (
        <>
          <SpeakButton text={result} size="sm" label={`השמעה: ${result}`} />
          <Explain ok>
            <MixedText text={t(why)} />
            {he && <span className="block text-sm font-normal text-muted">{t(he)}</span>}
          </Explain>
        </>
      )}
      {!done && picked != null && (
        <Explain ok={false}>
          <MixedText text={t(`לא כאן. ${why} {נסה|נסי|נסו} שוב.`)} />
        </Explain>
      )}
    </div>
  );
}

/* ------------------------------ quiz (learning only, no score) ------------------------------ */

function QuizView({ q, guided }: { q: QuizBlock; guided: boolean }) {
  const { t } = useApp();
  const sound = useSound();
  const [wrongPicks, setWrongPicks] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  const [hint, setHint] = useState(false);
  const last = wrongPicks[wrongPicks.length - 1];
  const pick = (i: number) => {
    if (done || wrongPicks.includes(i)) return;
    if (i === q.answer) {
      setDone(true);
      sound('success');
    } else {
      setWrongPicks((w) => [...w, i]);
      sound('error');
    }
  };
  const enOptions = q.options.every((o) => !/[\u0590-\u05FF]/.test(o));
  return (
    <div className="card flex flex-col gap-3 p-4">
      <p className="font-bold">
        <MixedText text={t(q.prompt)} />
      </p>
      {q.art && <LessonArt name={q.art} className="mx-auto h-24 w-24" />}
      {q.stemHe && <p className="text-center text-xl font-bold">{t(q.stemHe)}</p>}
      {(q.stem || q.audio) && (
        <div className="flex items-center justify-center gap-3">
          {q.stem && !q.audioOnly && (
            <p dir="ltr" lang="en" className="font-en en-big text-center">
              {q.stem}
            </p>
          )}
          {(q.audio || q.stem) && <SpeakButton text={q.audio ?? q.stem!.replace(/_+/g, '...')} size={q.audioOnly ? 'lg' : 'sm'} label="השמעה" />}
        </div>
      )}
      <div className="grid gap-2" role="group" aria-label="אפשרויות">
        {q.options.map((o, i) => {
          const state = done && i === q.answer ? 'correct' : wrongPicks.includes(i) ? 'wrong' : done ? 'dim' : undefined;
          return (
            <button key={o + i} type="button" className="option" data-state={state} disabled={done || wrongPicks.includes(i)} onClick={() => pick(i)}>
              {enOptions ? <En className="text-xl">{o}</En> : <span>{o}</span>}
              {state === 'correct' && <Check className="ms-auto h-5 w-5 text-ok" aria-hidden />}
              {state === 'wrong' && <X className="ms-auto h-5 w-5 text-bad" aria-hidden />}
            </button>
          );
        })}
      </div>
      {guided && q.hint && !done && (
        <div>
          {hint ? (
            <Explain ok={false}>
              <MixedText text={t(q.hint)} />
            </Explain>
          ) : (
            <button type="button" className="btn btn-ghost !min-h-11 text-sm" onClick={() => setHint(true)}>
              <Lightbulb className="h-4 w-4" aria-hidden /> רמז
            </button>
          )}
        </div>
      )}
      {!done && last != null && (
        <>
          <Explain ok={false}>
            <MixedText text={t(q.wrong?.[last] || 'לא בדיוק.')} /> <MixedText text={t('{נסה|נסי|נסו} שוב – טעות היא חלק מהלמידה.')} />
          </Explain>
          {q.extra && <BlockView block={q.extra} guided={guided} />}
        </>
      )}
      {done && (
        <Explain ok>
          <MixedText text={t(q.why)} />
          {q.full && (
            <span className="mt-1 flex items-center gap-2">
              <En className="text-lg font-bold">{q.full}</En>
              <SpeakButton text={q.full} size="sm" label={`השמעה: ${q.full}`} />
            </span>
          )}
        </Explain>
      )}
    </div>
  );
}

/* ------------------------------ worked example ------------------------------ */

function StepsBlock({ b }: { b: Extract<Block, { t: 'steps' }> }) {
  const { t } = useApp();
  const [shown, setShown] = useState(1);
  const all = shown >= b.steps.length;
  return (
    <div className="card flex flex-col gap-3 p-4">
      {b.stem && (
        <div className="flex items-center justify-center gap-2">
          <p dir="ltr" lang="en" className="font-en en-big text-center">
            <Marked text={b.stem} mark={b.mark} verbs={b.verbs} />
          </p>
          {!b.stem.includes('___') && <SpeakButton text={b.stem} size="sm" label={`השמעה: ${b.stem}`} />}
        </div>
      )}
      {b.stemHe && <p className="text-center text-xl font-bold">{t(b.stemHe)}</p>}
      <ol className="grid gap-2">
        {b.steps.slice(0, shown).map((s, i) => (
          <li key={i} className="anim-rise rounded-2xl bg-soft p-3">
            <p className="text-sm font-semibold text-muted">
              <MixedText text={t(s.q)} />
            </p>
            <p className="font-bold">
              <MixedText text={t(s.a)} />
            </p>
          </li>
        ))}
      </ol>
      {!all ? (
        <button type="button" className="btn btn-soft" onClick={() => setShown((n) => n + 1)}>
          השלב הבא <ChevronLeft className="h-5 w-5" aria-hidden />
        </button>
      ) : (
        b.result && (
          <div className="anim-pop flex items-center justify-center gap-2 rounded-2xl bg-ok-soft p-3">
            <Check className="h-6 w-6 text-ok" aria-hidden />
            {/[A-Za-z]/.test(b.result) ? (
              <>
                <p dir="ltr" lang="en" className="font-en text-2xl font-extrabold">
                  <Marked text={b.result} verbs={b.verbs} />
                </p>
                <SpeakButton text={b.result.replace(/ = .*/, '')} size="sm" label={`השמעה: ${b.result}`} />
              </>
            ) : (
              <p className="text-2xl font-extrabold">{b.result}</p>
            )}
            {b.resultHe && <p className="text-muted">({t(b.resultHe)})</p>}
          </div>
        )
      )}
    </div>
  );
}

/* ------------------------------ sentence builder ------------------------------ */

const PART_CLS = ['bg-soft', 'bg-[#f2f0fa]', 'bg-mint'];
const PART_LABEL = ['מי?', 'am / is / are', 'איך?'];

function PartsRow({ values, active }: { values: (string | null)[]; active?: number }) {
  return (
    <div className="grid grid-cols-3 gap-2" dir="ltr">
      {values.map((v, i) => (
        <div key={i} className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl p-2 ${PART_CLS[i]} ${active === i ? 'ring-4 ring-accent/40' : ''}`}>
          <span className="font-he text-xs font-bold text-muted" dir="rtl">
            {PART_LABEL[i]}
          </span>
          {v ? (
            <span className={`anim-pop font-en text-2xl font-extrabold ${i === 1 && v in VERB_CLS ? `rounded-md px-1 ${VERB_CLS[v as Be]}` : 'text-primary'}`}>{v}</span>
          ) : (
            <span className="h-8 w-12 rounded-lg border-2 border-dashed border-[#cfcbe2]" aria-label="ריק" />
          )}
        </div>
      ))}
    </div>
  );
}

function BuildBlock({ b }: { b: Extract<Block, { t: 'build' }> }) {
  const { t } = useApp();
  const sound = useSound();
  const [step, setStep] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const [okMsg, setOkMsg] = useState<string | null>(null);
  const values = b.slots.map((s, i) => (i < step ? s.options[s.answer] : null));
  const slot: BuildSlot | undefined = b.slots[step];
  const done = step >= 3;
  return (
    <div className="card flex flex-col gap-3 p-4">
      {b.art && <LessonArt name={b.art} className="mx-auto h-28 w-28" />}
      {b.he && <p className="text-center text-lg font-bold">{t(b.he)}</p>}
      <PartsRow values={values} active={done ? undefined : step} />
      {okMsg && !done && (
        <Explain ok>
          <MixedText text={t(okMsg)} />
        </Explain>
      )}
      {slot && (
        <div className="anim-rise flex flex-col gap-2">
          <p className="font-bold">
            <MixedText text={t(slot.ask)} />
          </p>
          <div className="flex flex-wrap justify-center gap-2" dir="ltr">
            {slot.options.map((o, i) => (
              <button
                key={o}
                type="button"
                className={`chip !min-h-12 !px-5 font-en text-xl font-bold ${wrong === i ? 'anim-shake !border-bad !bg-bad-soft' : ''}`}
                data-on="false"
                onClick={() => {
                  if (i === slot.answer) {
                    sound('success');
                    setOkMsg(slot.why);
                    setWrong(null);
                    setStep((s) => s + 1);
                  } else {
                    sound('error');
                    setWrong(i);
                  }
                }}
              >
                {o}
              </button>
            ))}
          </div>
          {wrong != null && (
            <Explain ok={false}>
              <MixedText text={t(`${slot.wrong?.[wrong] ? slot.wrong[wrong] + ' ' : ''}{נסה|נסי|נסו} שוב.`)} />
            </Explain>
          )}
        </div>
      )}
      {done && (
        <div className="anim-pop flex flex-col items-center gap-2 rounded-2xl bg-ok-soft p-3">
          <div className="flex items-center gap-2">
            <p dir="ltr" lang="en" className="font-en text-2xl font-extrabold">
              <Marked text={b.result} verbs />
            </p>
            <SpeakButton text={b.result} size="sm" label={`השמעה: ${b.result}`} />
          </div>
          <p className="text-sm text-ink">אות גדולה בהתחלה, נקודה בסוף – והמשפט מוכן!</p>
          <button
            type="button"
            className="btn btn-ghost !min-h-11 text-sm"
            onClick={() => {
              setStep(0);
              setOkMsg(null);
              setWrong(null);
            }}
          >
            <RotateCcw className="h-4 w-4" aria-hidden /> לבנות שוב
          </button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------ listening ------------------------------ */

function ListenBlock({ b }: { b: Extract<Block, { t: 'listen' }> }) {
  const { t } = useApp();
  const sound = useSound();
  const [wrongPicks, setWrongPicks] = useState<number[]>([]);
  const [done, setDone] = useState(false);
  return (
    <div className="card flex flex-col items-center gap-3 p-4">
      <p className="text-lg font-bold">
        <MixedText text={t(`{הקשב|הקשיבי|הקשיבו} ו{חפש|חפשי|חפשו}: ${b.focus}`)} />
      </p>
      <SpeakButton text={b.text} size="lg" label="השמעת המשפט" />
      <p className="text-xs text-muted">אפשר להקשיב כמה פעמים שרוצים</p>
      <div className="grid w-full grid-cols-3 gap-2" dir="ltr">
        {b.options.map((o, i) => {
          const state = done && i === b.answer ? 'correct' : wrongPicks.includes(i) ? 'wrong' : done ? 'dim' : undefined;
          return (
            <button
              key={o}
              type="button"
              className="option justify-center font-en text-xl"
              data-state={state}
              disabled={done || wrongPicks.includes(i)}
              onClick={() => {
                if (i === b.answer) {
                  setDone(true);
                  sound('success');
                } else {
                  setWrongPicks((w) => [...w, i]);
                  sound('error');
                }
              }}
            >
              {o}
            </button>
          );
        })}
      </div>
      {!done && wrongPicks.length > 0 && (
        <Explain ok={false}>
          <MixedText text={t('לא בדיוק. {הקשב|הקשיבי|הקשיבו} שוב – אפשר ללחוץ על הרמקול.')} />
        </Explain>
      )}
      {done && (
        <Explain ok>
          <MixedText text={t(b.why)} />
          <span className="mt-1 block">
            <En className="text-lg font-bold">{b.text}</En>
          </span>
        </Explain>
      )}
      {!done && !b.hideText && <En className="text-lg">{b.text}</En>}
    </div>
  );
}

/* ------------------------------ adjectives & words ------------------------------ */

const LESSON_ADJ_ART: Record<string, string> = {
  big: 'lesson-ball-big',
  small: 'lesson-ball-small',
  tall: 'lesson-tall',
  short: 'lesson-short',
  fast: 'lesson-fast',
  slow: 'lesson-slow',
  strong: 'lesson-strong',
  weak: 'lesson-weak',
};

function adjArt(a: Adjective, who: string): string | undefined {
  if (a.mood && PICTURE_ADJECTIVES.includes(a.mood)) return `kid-${who}-${a.mood}`;
  return LESSON_ADJ_ART[a.en];
}

function AdjCards({ words }: { words: string[] | 'all' }) {
  const { profile, customAdjectives } = useApp();
  const all = [...ADJECTIVES, ...customAdjectives];
  const list = words === 'all' ? all : words.map((w) => all.find((a) => a.en === w)).filter((a): a is Adjective => !!a);
  const gender = profile?.gender ?? 'n';
  const who = gender === 'f' ? 'she' : gender === 'm' ? 'he' : 'they';
  const subj = gender === 'f' ? 'She is' : gender === 'm' ? 'He is' : 'They are';
  const heSubj = gender === 'f' ? 'היא' : gender === 'm' ? 'הוא' : 'הם';
  const heWord = (a: Adjective) => (gender === 'f' ? a.heF ?? a.he : gender === 'm' ? a.he : a.heP ?? a.he);
  const compact = words === 'all';
  return (
    <ul className={`grid gap-3 ${compact ? 'grid-cols-1 sm:grid-cols-2' : ''}`}>
      {list.map((a) => {
        const art = adjArt(a, who);
        const sentence = `${subj} ${a.en}.`;
        return (
          <li key={a.en} className={`card flex items-center gap-3 ${compact ? 'p-2' : 'p-3'}`}>
            {art ? <LessonArt name={art} className={compact ? 'h-14 w-14' : 'h-20 w-20'} /> : <span className={compact ? 'w-1' : 'h-20 w-1'} />}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <En className={`${compact ? 'text-lg' : 'text-2xl'} font-extrabold text-primary`}>{a.en}</En>
                <span className="text-muted">=</span>
                <span className="font-bold">{heWord(a)}</span>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <En className="text-base">{sentence}</En>
                <span className="truncate text-xs text-muted">
                  {heSubj} {heWord(a)}.
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-1">
              <SpeakButton text={a.en} size="sm" label={`השמעת המילה ${a.en}`} />
              {!compact && <SpeakButton text={sentence} size="sm" label={`השמעת המשפט ${sentence}`} />}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function OppBlock({ rows }: { rows: { a: string; b: string; artA: string; artB: string }[] }) {
  const { profile } = useApp();
  const he = (w: string) => {
    const a = ADJECTIVES.find((x) => x.en === w);
    return a ? (profile?.gender === 'f' ? a.heF ?? a.he : a.he) : '';
  };
  return (
    <ul className="grid gap-3">
      {rows.map((r) => (
        <li key={r.a} className="card grid grid-cols-[1fr_auto_1fr] items-center gap-2 p-3" dir="ltr">
          {[
            [r.a, r.artA],
            null,
            [r.b, r.artB],
          ].map((cell, i) =>
            cell ? (
              <div key={i} className="flex flex-col items-center gap-1">
                <LessonArt name={cell[1]} className="h-20 w-20" />
                <div className="flex items-center gap-1">
                  <span className="font-en text-xl font-extrabold text-primary">{cell[0]}</span>
                  <SpeakButton text={cell[0]} size="sm" label={`השמעת ${cell[0]}`} />
                </div>
                <span className="font-he text-sm text-muted" dir="rtl">
                  {he(cell[0])}
                </span>
              </div>
            ) : (
              <span key={i} className="font-he text-sm font-bold text-accent" dir="rtl">
                הפוך
              </span>
            ),
          )}
        </li>
      ))}
    </ul>
  );
}

function WordBlock({ id }: { id: string }) {
  const { t, profile } = useApp();
  const w = VOCABULARY.find((x) => x.id === id);
  if (!w) return null;
  const ex = w.examples[0];
  const note = w.tip ?? USAGE_NOTES[w.id];
  return (
    <div className="flex flex-col gap-3">
      <div className="card flex flex-col items-center gap-2 p-4">
        {w.picture ? (
          <LessonArt name={w.picture} label={w.en} className="h-32 w-32" />
        ) : (
          // abstract word: a small situation (the companion says the example) instead of an unrelated picture
          <div className="flex w-full items-end gap-2" aria-hidden>
            <Mascot theme={profile?.theme} mood="happy" className="h-20 w-20 shrink-0" />
            <div className="relative mb-6 flex-1 rounded-2xl rounded-bl-none bg-soft p-3" dir="ltr">
              <p className="font-en text-lg font-bold">
                <Marked text={ex.en} mark={[w.en]} />
              </p>
            </div>
          </div>
        )}
        <div className="flex items-center gap-3">
          <En className="en-xl text-primary">{w.en}</En>
          <SpeakButton text={w.en} size="md" label={`השמעת המילה ${w.en}`} />
        </div>
        <p className="text-2xl font-bold">{w.he}</p>
      </div>
      <div className="card p-4">
        <p className="mb-1 text-sm font-semibold text-muted">במשפט:</p>
        <SentenceRow text={ex.en} he={ex.he} mark={[w.en]} />
      </div>
      {note && (
        <div className="flex items-start gap-2 rounded-2xl bg-mint p-3">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
          <p className="leading-relaxed">
            <MixedText text={t(note)} />
          </p>
        </div>
      )}
    </div>
  );
}

/* ------------------------------ dispatcher ------------------------------ */

export function BlockView({ block: b, guided = false }: { block: Block; guided?: boolean }) {
  const { t } = useApp();
  switch (b.t) {
    case 'say':
      return (
        <p className={`leading-relaxed ${b.big ? 'text-xl font-bold' : 'text-lg'}`}>
          <MixedText text={t(b.text)} />
        </p>
      );
    case 'he':
      return (
        <div className="card flex flex-col gap-1 p-4 text-xl font-semibold leading-relaxed">
          {b.lines.map((l, i) => (
            <p key={i}>
              <HeMarked line={l} mark={b.mark} />
            </p>
          ))}
        </div>
      );
    case 'en':
      return (
        <div className="card p-4">
          <SentenceRow text={b.text} he={b.he} mark={b.mark} verbs={b.verbs} big={b.big} />
        </div>
      );
    case 'ens':
      return (
        <div className="card flex flex-col gap-3 p-4">
          {b.rows.map((r) => (
            <SentenceRow key={r.text} text={r.text} he={r.he} mark={r.mark} verbs={b.verbs} />
          ))}
        </div>
      );
    case 'art':
      return (
        <figure className="flex flex-col items-center gap-1">
          <LessonArt name={b.name} label={b.label} className={ART_SIZE[b.size ?? 'md']} />
          {b.caption && <figcaption className="text-sm text-muted">{t(b.caption)}</figcaption>}
        </figure>
      );
    case 'arts':
      return (
        <div className="flex flex-wrap justify-center gap-3">
          {b.items.map((it) => (
            <figure key={it.name + it.caption} className="card flex w-[7.5rem] flex-col items-center gap-1 p-2">
              <LessonArt name={it.name} label={it.label} className="h-20 w-20" />
              {it.en ? (
                <span className="flex items-center gap-1">
                  <En className="font-bold text-primary">{it.en}</En>
                  <SpeakButton text={it.en} size="sm" label={`השמעת ${it.en}`} className="!h-10 !w-10" />
                </span>
              ) : null}
              <figcaption className="text-center text-sm font-semibold">
                <MixedText text={t(it.caption)} />
              </figcaption>
            </figure>
          ))}
        </div>
      );
    case 'swap':
      return <SwapBlock {...b} />;
    case 'insert':
      return <InsertBlock {...b} />;
    case 'place':
      return <PlaceBlock {...b} />;
    case 'fix':
      return (
        <div className="card flex flex-col gap-2 p-4">
          <p className="flex items-center gap-2 text-bad" dir="ltr">
            <X className="h-5 w-5 shrink-0" aria-hidden />
            <span className="font-en text-xl font-bold">{b.wrong}</span>
          </p>
          <div className="flex items-center gap-2 text-ok" dir="ltr">
            <Check className="h-5 w-5 shrink-0" aria-hidden />
            <span className="font-en flex-1 text-xl font-bold text-ink">
              <Marked text={b.right} verbs={b.verbs} />
            </span>
            <SpeakButton text={b.right} size="sm" label={`השמעה: ${b.right}`} />
          </div>
          <p className="leading-relaxed text-muted">
            <MixedText text={t(b.why)} />
          </p>
        </div>
      );
    case 'tip':
      return (
        <div className="flex items-start gap-2 rounded-2xl bg-mint p-3">
          <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
          <p className="font-semibold leading-relaxed">
            <MixedText text={t(b.text)} />
          </p>
        </div>
      );
    case 'card':
      return (
        <div className="card flex flex-col items-center gap-2 p-4 text-center">
          {b.art && <LessonArt name={b.art} label={b.en} className="h-32 w-32" />}
          <div className="flex items-center gap-3">
            <En className={`${b.big ? 'en-xl' : 'en-big'} text-primary`}>{b.en}</En>
            <SpeakButton text={b.en} size="md" label={`השמעת ${b.en}`} />
          </div>
          <p className="text-xl font-bold">{b.he}</p>
          {b.text && (
            <p className="text-lg leading-relaxed">
              <MixedText text={t(b.text)} />
            </p>
          )}
        </div>
      );
    case 'group':
      return (
        <div className={`flex items-center gap-3 rounded-2xl border-2 p-3 ${VERB_CLS[b.be]} border-current`}>
          <div className="flex flex-wrap gap-2" dir="ltr">
            {b.who.map((w) => (
              <span key={w} className="rounded-xl bg-white px-3 py-1 font-en text-xl font-extrabold text-ink">
                {w}
              </span>
            ))}
          </div>
          <span className="text-2xl font-bold" aria-hidden>
            ←
          </span>
          <span className="flex items-center gap-1 font-en text-3xl font-extrabold">
            {VERB_ICON[b.be]}
            {b.be}
          </span>
          {b.text && (
            <p className="ms-auto hidden text-sm font-semibold text-ink sm:block">
              <MixedText text={t(b.text)} />
            </p>
          )}
        </div>
      );
    case 'steps':
      return <StepsBlock b={b} />;
    case 'quiz':
      return <QuizView q={b} guided={guided} />;
    case 'build':
      return <BuildBlock b={b} />;
    case 'text':
      return <TextBlock b={b} />;
    case 'table':
      return (
        <div className="card overflow-hidden">
          <table className="w-full text-start">
            {b.head && (
              <thead className="bg-soft text-sm">
                <tr>
                  {b.head.map((h, i) => (
                    <th key={i} className="px-3 py-2 text-start font-bold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody className="divide-y divide-[#efedf6]">
              {b.rows.map((r, ri) => (
                <tr key={ri}>
                  {r.map((c, ci) => {
                    const isEn = b.en === 'both' || b.en === ci;
                    return (
                      <td key={ci} className={`px-3 py-2 align-top ${ci === 0 ? 'font-bold' : ''}`}>
                        {isEn ? (
                          <span className="flex items-center gap-2">
                            <En className="text-lg font-bold text-primary">{c}</En>
                          </span>
                        ) : (
                          <MixedText text={t(c)} />
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'qwords':
      return (
        <ul className="grid gap-2">
          {b.rows.map((r) => (
            <li key={r.en} className="card flex items-center gap-3 p-3">
              <En className="w-28 shrink-0 text-xl font-extrabold text-primary">{r.en}</En>
              <div className="min-w-0 flex-1">
                <p className="font-bold">{r.he}</p>
                <p className="text-sm text-muted">{r.look}</p>
              </div>
              <SpeakButton text={r.en} size="sm" label={`השמעת ${r.en}`} />
            </li>
          ))}
        </ul>
      );
    case 'listen':
      return <ListenBlock b={b} />;
    case 'pairs':
      return (
        <ul className="grid gap-3">
          {b.rows.map((r) => (
            <li key={r.a} className="card flex flex-col gap-2 p-3">
              <div className="grid grid-cols-2 gap-2" dir="ltr">
                {[
                  [r.a, r.ha],
                  [r.b, r.hb],
                ].map(([w, n]) => (
                  <div key={w} className="flex items-center justify-between gap-2 rounded-2xl bg-soft p-2">
                    <span>
                      <span className="font-en block text-lg font-extrabold">{w}</span>
                      <span className="font-en text-2xl font-extrabold text-primary">{n}</span>
                    </span>
                    <SpeakButton text={w} size="sm" label={`השמעת ${w}`} />
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted">
                <MixedText text={t(r.tip)} />
              </p>
            </li>
          ))}
        </ul>
      );
    case 'compare':
      return (
        <ul className="grid gap-3">
          {b.rows.map((r) => (
            <li key={r.en} className="card flex items-center gap-3 p-3">
              <LessonArt name={r.art} className="h-20 w-20" />
              <div className="min-w-0 flex-1">
                <En className="text-2xl font-extrabold text-primary">{r.en}</En>
                <p className="font-semibold">
                  <MixedText text={t(r.text)} />
                </p>
                <p className="mt-1 text-sm" dir="ltr">
                  <span className="font-en">{r.ex}</span> <span className="text-muted">→</span> <span className="font-en font-extrabold text-accent">{r.exTo}</span>
                </p>
              </div>
            </li>
          ))}
        </ul>
      );
    case 'adj':
      return <AdjCards words={b.words} />;
    case 'opp':
      return <OppBlock rows={b.rows} />;
    case 'word':
      return <WordBlock id={b.id} />;
    case 'chips':
      return (
        <div className="flex flex-wrap justify-center gap-2" dir="ltr">
          {b.words.map((w) => (
            <span key={w} className="rounded-xl bg-soft px-3 py-1 font-en text-lg font-bold text-primary-ink">
              {w}
            </span>
          ))}
        </div>
      );
    case 'parts':
      return (
        <div className="card flex flex-col gap-3 p-4">
          <PartsRow values={[b.who, b.verb, b.how]} />
          {b.result && (
            <div className="flex items-center justify-center gap-2">
              <p dir="ltr" lang="en" className="font-en text-2xl font-extrabold">
                <Marked text={b.result} verbs />
              </p>
              <SpeakButton text={b.result} size="sm" label={`השמעה: ${b.result}`} />
            </div>
          )}
        </div>
      );
  }
}

function TextBlock({ b }: { b: Extract<Block, { t: 'text' }> }) {
  const { t } = useApp();
  const [he, setHe] = useState(false);
  return (
    <div className="card flex flex-col gap-2 p-4">
      <div className="flex items-center gap-2">
        {b.title && <En className="flex-1 text-xl font-extrabold text-primary">{b.title}</En>}
        <SpeakButton text={b.lines.join(' ')} size="sm" label="השמעת הטקסט" />
      </div>
      <div dir="ltr" lang="en" className="font-en flex flex-col gap-1 text-lg leading-relaxed">
        {b.lines.map((l, i) => (
          <p key={i} className={`rounded-lg px-1 ${b.markLine === i ? 'anim-pop bg-warn-soft' : ''}`}>
            <Marked text={l} mark={b.markLine === i ? b.mark : undefined} />
            {he && b.he?.[i] && (
              <span className="font-he block text-sm text-muted" dir="rtl">
                {t(b.he[i])}
              </span>
            )}
          </p>
        ))}
      </div>
      {b.he && (
        <button type="button" className="btn btn-ghost !min-h-11 self-start text-sm" onClick={() => setHe((v) => !v)} aria-pressed={he}>
          {he ? 'הסתרת התרגום' : 'הצגת תרגום'}
        </button>
      )}
    </div>
  );
}

