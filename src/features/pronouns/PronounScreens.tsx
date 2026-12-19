import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Dices, RotateCcw, X } from 'lucide-react';
import { DICE_CHOICES, DICE_FACES, PRONOUNS, PRONOUN_BY_ID, type PronounId } from '../../data/pronouns';
import { useApp } from '../../hooks/useApp';
import { En, Page, ProgressBar, SectionTitle, SpeakButton, StatusBadge, TopBar } from '../../components/ui';
import { Illustration } from '../../components/illustrations/Illustration';
import { status } from '../../services/learningEngine';
import { recordAnswer } from '../../services/learningEngine';
import { MixedText } from '../runner/Feedback';
import { chime } from '../../services/audio';
import { shuffle } from '../../utils/text';
import { LessonEntry } from '../lessons/LessonPlayer';

const BOOK_EXAMPLES: [string, string][] = [
  ['Mom and I', 'We'],
  ['Dan', 'He'],
  ['The girl', 'She'],
  ['My friends', 'They'],
  ['The computer', 'It'],
  ['You and Dad', 'You'],
];

const EXTRA_EXAMPLES: [string, string][] = [
  ['My sister', 'She'],
  ['The boys', 'They'],
  ['The book', 'It'],
  ['My brother and I', 'We'],
  ['You and your friends', 'You'],
];

export function PronounsHome() {
  const { progress, t } = useApp();
  return (
    <>
      <TopBar title="מי זה מי? – כינויי גוף" />
      <Page>
        <div className="card mt-2 flex items-center gap-4 p-4">
          <Illustration name="track-pronouns" className="h-16 w-16" />
          <p className="leading-relaxed">
            כינוי גוף מחליף שם של אדם, קבוצה או חפץ. במקום לומר <En>Dan</En> שוב ושוב – אומרים <En>He</En>.
          </p>
        </div>
        <LessonEntry topic="/pronouns" />

        <SectionTitle>כל כינויי הגוף</SectionTitle>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {PRONOUNS.map((p) => (
            <li key={p.id} className="card flex flex-col items-center gap-1 p-3 text-center">
              <Illustration name={p.picture} className="h-20 w-20" label={p.id} />
              <div className="flex items-center gap-2">
                <En className="text-2xl font-extrabold text-primary">{p.id}</En>
                <SpeakButton text={p.id} size="sm" label={`השמעת ${p.id}`} />
              </div>
              <span className="font-bold">{p.he}</span>
              <span className="text-xs leading-snug text-muted">{t(p.explainHe)}</span>
              <StatusBadge status={status(progress.items[`pron:${p.id}`])} />
            </li>
          ))}
        </ul>

        <SectionTitle>שלושה שמתבלבלים: We · You · They</SectionTitle>
        <div className="grid gap-3">
          <Rule pron="We" text="אני + עוד מישהו. אם יש בקבוצה I או me – זה We." ex="Mom and I → We" />
          <Rule pron="You" text="פונים אל מישהו (אתה, את, אתם, אתן). אם יש בקבוצה you – זה You." ex="You and Dad → You" />
          <Rule pron="They" text="מדברים על כמה אנשים או דברים – בלי אותי ובלי מי שאני פונה אליו." ex="My friends → They" />
        </div>

        <SectionTitle>דוגמאות מהספר (עמוד 13)</SectionTitle>
        <ExampleList rows={BOOK_EXAMPLES} />
        <SectionTitle>עוד דוגמאות</SectionTitle>
        <ExampleList rows={EXTRA_EXAMPLES} />

        <SectionTitle>תרגול</SectionTitle>
        <div className="grid gap-3">
          <Link to="/run/pronouns" className="btn btn-primary w-full">
            {t('{התחל|התחילי|התחילו} תרגול כינויי גוף')}
          </Link>
          <Link to="/pronouns/dice" className="btn btn-soft w-full">
            <Dices className="h-5 w-5" aria-hidden /> משחק הקובייה
          </Link>
        </div>
      </Page>
    </>
  );
}

function Rule({ pron, text, ex }: { pron: string; text: string; ex: string }) {
  return (
    <div className="card flex items-start gap-3 p-4">
      <En className="grid h-14 w-16 shrink-0 place-items-center rounded-2xl bg-soft text-xl font-extrabold text-primary">{pron}</En>
      <div>
        <p className="leading-relaxed">
          <MixedText text={text} />
        </p>
        <En className="mt-1 block font-bold text-accent">{ex}</En>
      </div>
    </div>
  );
}

function ExampleList({ rows }: { rows: [string, string][] }) {
  return (
    <ul className="card divide-y divide-[#efedf6]">
      {rows.map(([a, b]) => (
        <li key={a} className="flex min-h-14 items-center gap-3 px-4 py-2" dir="ltr">
          <span className="font-en flex-1 text-lg">{a}</span>
          <span className="text-muted" aria-hidden>
            →
          </span>
          <span className="font-en w-16 text-lg font-extrabold text-primary">{b}</span>
          <SpeakButton text={`${a}. ${b}.`} size="sm" label={`השמעת ${a}`} />
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------ dice game ------------------------------ */

const ROUNDS = 8;

export function DiceGame() {
  const { t, mutate } = useApp();
  const nav = useNavigate();
  const [face, setFace] = useState<(typeof DICE_FACES)[number] | null>(null);
  const [rolling, setRolling] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const choices = useMemo(() => {
    if (!face) return [];
    const right = shuffle(DICE_CHOICES.filter((c) => c.p === face.p)).slice(0, 1);
    const wrong = shuffle(DICE_CHOICES.filter((c) => c.p !== face.p)).slice(0, 3);
    return shuffle([...right, ...wrong]);
  }, [face]);

  const roll = () => {
    setRolling(true);
    setPicked(null);
    setMsg(null);
    const f = DICE_FACES[Math.floor(Math.random() * DICE_FACES.length)];
    setTimeout(() => {
      setFace(f);
      setRolling(false);
    }, 450);
  };

  const pick = (label: string, p: PronounId) => {
    if (!face || picked) return;
    setPicked(label);
    const ok = p === face.p;
    if (ok) setScore((s) => s + 1);
    chime(ok ? 'success' : 'error');
    mutate((pr) => recordAnswer(pr, { itemId: `pron:${face.p}`, correct: ok, firstTry: true, hinted: false, mode: 'dice', questionId: 'dice', now: Date.now() }));
    setMsg(
      ok
        ? { ok, text: `נכון! ${label} = ${face.p}.` }
        : { ok, text: `${label} = ${p}, לא ${face.p}. ${face.p} = ${PRONOUN_BY_ID[face.p].he}.` },
    );
    setRound((r) => r + 1);
  };

  const over = round >= ROUNDS && !!msg;

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4 safe-top">
      <div className="flex items-center gap-3 py-3">
        <button type="button" className="btn btn-ghost !min-h-12 !w-12 !p-0" onClick={() => nav(-1)} aria-label="יציאה">
          <X className="h-6 w-6" aria-hidden />
        </button>
        <ProgressBar value={round / ROUNDS} tone="ribbon" label="התקדמות במשחק" />
        <span className="text-sm font-semibold text-muted">
          {score}/{ROUNDS}
        </span>
      </div>
      <h1 className="text-center text-2xl font-extrabold">משחק הקובייה</h1>
      <p className="mt-1 text-center text-muted">{t('{הטל|הטילי|הטילו} את הקובייה ו{בחר|בחרי|בחרו} מי מתאים לכינוי הגוף.')}</p>

      <div className="my-6 grid place-items-center">
        <div
          className={`grid h-32 w-32 place-items-center rounded-[1.75rem] text-4xl font-extrabold text-white shadow-lg transition ${rolling ? 'anim-shake' : 'anim-pop'}`}
          style={{ background: face?.color ?? 'var(--color-primary)' }}
          aria-live="polite"
        >
          <span className="font-en">{rolling ? '?' : (face?.p ?? <Dices className="h-14 w-14" aria-label="קובייה" />)}</span>
        </div>
      </div>

      {over ? (
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="text-xl font-bold">
            {t('{צברת|צברת|צברתם}')} {score} מתוך {ROUNDS}!
          </p>
          <p className="text-muted">כל משחק מחזק את ההבחנה בין כינויי הגוף.</p>
          <button
            type="button"
            className="btn btn-primary w-full"
            onClick={() => {
              setRound(0);
              setScore(0);
              setFace(null);
              setMsg(null);
              setPicked(null);
            }}
          >
            <RotateCcw className="h-5 w-5" aria-hidden /> משחק חדש
          </button>
          <Link to="/pronouns" className="btn btn-ghost">
            חזרה לכינויי גוף
          </Link>
        </div>
      ) : (
        <>
          {face && !rolling && (
            <div className="grid grid-cols-2 gap-3">
              {choices.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  className="option !flex-col !items-center !justify-center !text-center"
                  data-state={picked ? (c.p === face.p ? 'correct' : picked === c.label ? 'wrong' : 'dim') : undefined}
                  disabled={!!picked}
                  onClick={() => pick(c.label, c.p)}
                >
                  <Illustration name={c.picture} className="h-16 w-16" />
                  <En className="text-lg">{c.label}</En>
                </button>
              ))}
            </div>
          )}
          {msg && (
            <p className={`mt-4 rounded-2xl p-3 text-center font-semibold ${msg.ok ? 'bg-ok-soft text-ok' : 'bg-warn-soft text-warn'}`} role="status">
              <MixedText text={msg.text} />
            </p>
          )}
          <div className="safe-bottom mt-auto py-4">
            <button type="button" className="btn btn-primary w-full" onClick={roll} disabled={rolling || (!!face && !picked)}>
              <Dices className="h-5 w-5" aria-hidden /> {face ? 'הטלה הבאה' : 'הטלת קובייה'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
