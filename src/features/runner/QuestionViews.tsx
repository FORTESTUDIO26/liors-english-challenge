import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Delete, RotateCcw } from 'lucide-react';
import type { ChoiceQuestion, MatchQuestion, OrderQuestion, Question, TypeQuestion, WriteQuestion } from '../../types';
import { Illustration } from '../../components/illustrations/Illustration';
import { En, SpeakButton } from '../../components/ui';
import { useApp } from '../../hooks/useApp';
import { seeded, shuffle } from '../../utils/text';
import { answerBank, appendWord, letterBank, removeLastWord, sentenceBank, spellingBank, type BankChip } from '../../services/wordBank';

/* ------------------------------ word bank ------------------------------ */

/** is the word bank on for this learner (default: on) */
function useWordBankOn(): boolean {
  const { profile } = useApp();
  return profile?.settings.wordBank !== false;
}

/**
 * Tappable chips with correct AND incorrect words.
 * mode "append": builds a sentence word by word; "replace": picks one answer.
 */
export function WordBank({
  chips,
  value,
  onChange,
  mode,
  disabled,
}: {
  chips: BankChip[];
  value: string;
  onChange: (v: string) => void;
  mode: 'append' | 'replace';
  disabled?: boolean;
}) {
  const { t } = useApp();
  const [used, setUsed] = useState<string[]>([]);
  // typing by hand or clearing the field resets which chips are used
  const usedNow = value.trim() ? used : [];
  return (
    <section className="rounded-2xl border-2 border-dashed border-[#d9d6ea] bg-white/70 p-3" aria-label="מחסן מילים">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-sm font-bold text-primary">מחסן מילים</p>
        <p className="text-xs text-muted">{t('יש כאן מילים נכונות וגם לא נכונות – {בחר|בחרי|בחרו} בזהירות')}</p>
      </div>
      <div dir="ltr" lang="en" className="flex flex-wrap justify-center gap-2">
        {chips.map((c) => {
          const isUsed = mode === 'append' ? usedNow.includes(c.id) : value.trim().toLowerCase() === c.text.toLowerCase();
          return (
            <button
              key={c.id}
              type="button"
              disabled={disabled || (mode === 'append' && isUsed)}
              aria-pressed={mode === 'replace' ? isUsed : undefined}
              className={`font-en min-h-12 min-w-12 rounded-xl border-2 px-3 py-1.5 text-lg font-bold transition active:scale-95 disabled:opacity-30 ${
                mode === 'replace' && isUsed ? 'border-accent bg-soft text-primary-ink' : 'border-[#d9d6ea] bg-white'
              }`}
              onClick={() => {
                if (mode === 'append') {
                  onChange(appendWord(value, c.text));
                  setUsed([...usedNow, c.id]);
                } else onChange(c.text);
              }}
            >
              {c.text}
            </button>
          );
        })}
      </div>
      {mode === 'append' && value.trim() && !disabled && (
        <div className="mt-2 flex justify-center gap-2">
          <button
            type="button"
            className="btn btn-ghost !min-h-11 text-sm"
            onClick={() => {
              onChange(removeLastWord(value));
              setUsed(usedNow.slice(0, -1));
            }}
          >
            <Delete className="h-4 w-4" aria-hidden /> מחיקת מילה
          </button>
          <button
            type="button"
            className="btn btn-ghost !min-h-11 text-sm"
            onClick={() => {
              onChange('');
              setUsed([]);
            }}
          >
            <RotateCcw className="h-4 w-4" aria-hidden /> ניקוי
          </button>
        </div>
      )}
    </section>
  );
}

/* ------------------------------ question header ------------------------------ */

export function QuestionHeader({ q, showHelper = true, examMode = false }: { q: Question; showHelper?: boolean; examMode?: boolean }) {
  const { t } = useApp();
  const stemLines = q.stem?.split('\n') ?? [];
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      {q.prompt && <p className="text-base font-semibold text-muted">{t(q.prompt)}</p>}
      {q.picture && <Illustration name={q.picture} className="h-36 w-36" label="תמונה לשאלה" />}
      {q.audioOnly && q.audio && (
        <div className="flex flex-col items-center gap-2">
          <SpeakButton text={q.audio} size="lg" label="השמעת המילה" />
          <span className="text-sm text-muted">{t('{לחץ|לחצי|לחצו} כדי לשמוע')}</span>
        </div>
      )}
      {stemLines.length > 0 && !q.audioOnly && (
        <div className="flex w-full items-center justify-center gap-3">
          <div className="min-w-0" dir="ltr" lang="en">
            {stemLines.map((line, i) => (
              <p key={i} className={`font-en break-words ${q.stem!.length > 40 || stemLines.length > 1 ? 'text-xl font-bold leading-snug' : q.stem!.length > 14 ? 'en-big' : 'en-xl'}`}>
                <StemText text={line} />
              </p>
            ))}
          </div>
          {q.audio && !examMode && <SpeakButton text={q.audio} size="sm" />}
        </div>
      )}
      {showHelper && q.helperWords?.length ? <p className="text-xs text-muted">מילות עזר (לא מרשימת החובה): {q.helperWords.join(', ')}</p> : null}
    </div>
  );
}

/** renders ___ as a visible blank box */
function StemText({ text }: { text: string }) {
  const parts = text.split('___');
  return (
    <>
      {parts.map((p, i) => (
        <span key={i}>
          {p}
          {i < parts.length - 1 && <span className="mx-1 inline-block min-w-[3.2rem] translate-y-1 border-b-4 border-accent/70" aria-label="מקום ריק" />}
        </span>
      ))}
    </>
  );
}

/* ------------------------------ choice ------------------------------ */

export type OptState = 'selected' | 'correct' | 'wrong' | 'dim' | undefined;

export function ChoiceView({
  q,
  order,
  states,
  disabled,
  hidden = [],
  onPick,
}: {
  q: ChoiceQuestion;
  order: string[];
  states: Record<string, OptState>;
  disabled?: boolean;
  hidden?: string[];
  onPick: (id: string) => void;
}) {
  const opts = order.map((id) => q.options.find((o) => o.id === id)!).filter(Boolean);
  const pictures = q.layout === 'pictures' || opts.every((o) => o.picture);
  const short = opts.every((o) => o.label.length <= 12);
  const grid = pictures || q.layout === 'grid' || (short && opts.length === 4);
  const multi = q.correct.length > 1;
  return (
    <div className={grid ? 'grid grid-cols-2 gap-3' : 'flex flex-col gap-3'} role={multi ? 'group' : 'radiogroup'} aria-label="אפשרויות">
      {opts.map((o) => {
        const st = states[o.id];
        const gone = hidden.includes(o.id);
        return (
          <button
            key={o.id}
            type="button"
            role={multi ? 'checkbox' : 'radio'}
            aria-checked={st === 'selected' || st === 'correct' || st === 'wrong'}
            className={`option ${pictures ? '!flex-col !items-center !justify-center !text-center' : grid ? 'justify-center !text-center' : ''} ${st === 'wrong' ? 'anim-shake' : ''} ${gone ? 'invisible' : ''}`}
            data-state={st}
            disabled={disabled || gone}
            onClick={() => onPick(o.id)}
          >
            {o.picture && <Illustration name={o.picture} className="h-20 w-20" />}
            {o.lang === 'en' ? <En className={o.label.length > 18 ? 'text-lg' : 'text-xl'}>{o.label}</En> : <span className="text-lg">{o.label}</span>}
            {st === 'correct' && <Check className="absolute end-3 top-3 h-5 w-5 text-ok" aria-label="נכון" />}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------ order (build a sentence / sequence) ------------------------------ */

export function OrderView({
  q,
  value,
  onChange,
  disabled,
  state,
}: {
  q: OrderQuestion;
  value: number[];
  onChange: (v: number[]) => void;
  disabled?: boolean;
  state?: 'correct' | 'wrong';
}) {
  const order = useMemo(() => {
    const idx = q.tokens.map((_, i) => i);
    let s = shuffle(idx, seeded(q.id.length * 31 + q.tokens.length));
    if (s.every((v, i) => v === i)) s = idx.slice().reverse();
    return s;
  }, [q]);
  const long = q.tokens.some((t) => t.length > 14);
  const placed = value.map((i) => q.tokens[i]);
  return (
    <div className="flex flex-col gap-4">
      <div
        dir="ltr"
        lang="en"
        className={`flex min-h-[72px] flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed p-3 ${
          state === 'correct' ? 'border-ok bg-ok-soft' : state === 'wrong' ? 'border-bad bg-bad-soft anim-shake' : 'border-[#d9d6ea] bg-white'
        } ${long ? 'flex-col items-stretch' : ''}`}
        aria-label="המשפט שבנית"
      >
        {placed.length === 0 && <span className="w-full text-center font-he text-sm text-muted" dir="rtl">{long ? 'לחצו על האירועים לפי הסדר' : 'לחצו על המילים לפי הסדר'}</span>}
        {value.map((ti, i) => (
          <button
            key={`${ti}-${i}`}
            type="button"
            disabled={disabled}
            className={`font-en rounded-xl bg-accent px-3 py-2 text-lg font-bold text-white ${long ? 'text-start text-base' : ''}`}
            onClick={() => onChange(value.filter((_, j) => j !== i))}
          >
            {long && <span className="me-2 opacity-70">{i + 1}.</span>}
            {q.tokens[ti]}
          </button>
        ))}
      </div>
      <div dir="ltr" lang="en" className={`flex flex-wrap justify-center gap-2 ${long ? 'flex-col items-stretch' : ''}`}>
        {order.map((ti) =>
          value.includes(ti) ? (
            <span key={ti} className={`rounded-xl border-2 border-transparent bg-soft/60 px-3 py-2 text-lg text-transparent ${long ? 'text-base' : ''}`} aria-hidden>
              {q.tokens[ti]}
            </span>
          ) : (
            <button
              key={ti}
              type="button"
              disabled={disabled}
              className={`font-en min-h-12 rounded-xl border-2 border-[#d9d6ea] bg-white px-3 py-2 text-lg font-bold active:scale-95 ${long ? 'text-start text-base' : ''}`}
              onClick={() => onChange([...value, ti])}
            >
              {q.tokens[ti]}
            </button>
          ),
        )}
      </div>
      {value.length > 0 && !disabled && (
        <button type="button" className="btn btn-ghost self-center !min-h-11 text-sm" onClick={() => onChange([])}>
          <RotateCcw className="h-4 w-4" aria-hidden /> התחלה מחדש
        </button>
      )}
    </div>
  );
}

/* ------------------------------ typing (spelling / short answer) ------------------------------ */

export function TypeView({
  q,
  value,
  onChange,
  onSubmit,
  disabled,
  state,
}: {
  q: TypeQuestion;
  value: string;
  onChange: (v: string) => void;
  onSubmit?: () => void;
  disabled?: boolean;
  state?: 'correct' | 'wrong';
}) {
  const ref = useRef<HTMLInputElement>(null);
  const border = state === 'correct' ? '!border-ok !bg-ok-soft' : state === 'wrong' ? '!border-bad !bg-bad-soft' : '';
  const bankOn = useWordBankOn();
  const chips = useMemo(() => (q.spell === 'missing' ? [] : q.spell === 'free' ? spellingBank(q) : answerBank(q)), [q]);
  if (q.spell === 'missing') {
    return (
      <div className="flex flex-col items-center gap-4">
        <p dir="ltr" lang="en" className="font-en text-4xl font-bold tracking-[0.2em]">
          {q.pattern!.split('').map((ch, i) =>
            ch === '_' ? (
              <span key={i} className="mx-0.5 inline-block min-w-[1.4ch] border-b-4 border-accent text-accent">
                {value || '\u00A0'}
              </span>
            ) : (
              <span key={i}>{ch}</span>
            ),
          )}
        </p>
        <input
          ref={ref}
          className={`input-en !w-24 text-center ${border}`}
          value={value}
          maxLength={1}
          disabled={disabled}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          aria-label="האות החסרה"
          onChange={(e) => onChange(e.target.value.replace(/[^a-zA-Z]/g, '').slice(-1))}
          onKeyDown={(e) => e.key === 'Enter' && onSubmit?.()}
        />
        {bankOn && <WordBank chips={letterBank(q)} value={value} onChange={onChange} mode="replace" disabled={disabled} />}
      </div>
    );
  }
  if (q.spell === 'scramble') {
    return <ScrambleView q={q} value={value} onChange={onChange} disabled={disabled} border={border} />;
  }
  return (
    <div className="flex flex-col gap-3">
    <input
      ref={ref}
      className={`input-en ${border}`}
      value={value}
      disabled={disabled}
      dir="ltr"
      lang="en"
      autoCapitalize="none"
      autoCorrect="off"
      autoComplete="off"
      spellCheck={false}
      enterKeyHint="done"
      placeholder="Type here…"
      aria-label="התשובה שלך באנגלית"
      onFocus={() => setTimeout(() => ref.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300)}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => e.key === 'Enter' && onSubmit?.()}
    />
    {bankOn && <WordBank chips={chips} value={value} onChange={onChange} mode={q.spell === 'free' ? 'replace' : 'append'} disabled={disabled} />}
    </div>
  );
}

function ScrambleView({ q, value, onChange, disabled, border }: { q: TypeQuestion; value: string; onChange: (v: string) => void; disabled?: boolean; border: string }) {
  // value = indexes joined by ','
  const used = value ? value.split(',').map(Number) : [];
  const letters = q.letters ?? [];
  return (
    <div className="flex flex-col items-center gap-4">
      <div dir="ltr" lang="en" className={`flex min-h-[64px] w-full flex-wrap items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-[#d9d6ea] bg-white p-3 ${border}`}>
        {used.map((i, k) => (
          <span key={k} className="font-en text-3xl font-bold">
            {letters[i]}
          </span>
        ))}
        {!used.length && <span className="font-he text-sm text-muted">לחצו על האותיות לפי הסדר</span>}
      </div>
      <div dir="ltr" className="flex flex-wrap justify-center gap-2">
        {letters.map((l, i) => (
          <button
            key={i}
            type="button"
            disabled={disabled || used.includes(i)}
            className="font-en grid h-12 w-12 place-items-center rounded-xl border-2 border-[#d9d6ea] bg-white text-2xl font-bold disabled:opacity-30"
            onClick={() => onChange([...used, i].join(','))}
          >
            {l}
          </button>
        ))}
      </div>
      {used.length > 0 && !disabled && (
        <button type="button" className="btn btn-ghost !min-h-11 text-sm" onClick={() => onChange(used.slice(0, -1).join(','))}>
          <Delete className="h-4 w-4" aria-hidden /> מחיקת אות
        </button>
      )}
    </div>
  );
}

export function scrambleToWord(q: TypeQuestion, value: string): string {
  if (q.spell !== 'scramble') return value;
  const used = value ? value.split(',').map(Number) : [];
  return used.map((i) => q.letters?.[i] ?? '').join('');
}

/* ------------------------------ writing ------------------------------ */

export function WriteView({
  q,
  value,
  onChange,
  onSubmit,
  disabled,
  scaffold,
}: {
  q: WriteQuestion;
  value: string;
  onChange: (v: string) => void;
  onSubmit?: () => void;
  disabled?: boolean;
  scaffold?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const bankOn = useWordBankOn();
  const chips = useMemo(() => sentenceBank(q.task, q.id), [q.task, q.id]);
  return (
    <div className="flex flex-col gap-3">
      {scaffold && (
        <div className="grid grid-cols-3 gap-2 text-center text-sm" aria-hidden>
          <span className="rounded-xl bg-soft px-2 py-2 font-semibold">מי?</span>
          <span className="rounded-xl bg-[#f2f0fa] px-2 py-2 font-semibold">
            <En>am / is / are</En>
          </span>
          <span className="rounded-xl bg-mint px-2 py-2 font-semibold">תיאור</span>
        </div>
      )}
      <input
        ref={ref}
        className="input-en"
        value={value}
        disabled={disabled}
        dir="ltr"
        lang="en"
        autoCapitalize="sentences"
        autoCorrect="off"
        autoComplete="off"
        spellCheck={false}
        enterKeyHint="done"
        placeholder="Write the sentence here…"
        aria-label="המשפט שלך באנגלית"
        onFocus={() => setTimeout(() => ref.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 300)}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && onSubmit?.()}
      />
      {bankOn && <WordBank chips={chips} value={value} onChange={onChange} mode="append" disabled={disabled} />}
    </div>
  );
}

/* ------------------------------ matching pairs ------------------------------ */

export interface MatchResult {
  itemId: string;
  firstTry: boolean;
  wrongWith?: string;
}

export function MatchView({ q, onDone }: { q: MatchQuestion; onDone: (results: MatchResult[]) => void }) {
  const right = useMemo(() => shuffle(q.pairs.map((p) => p.id), seeded(q.pairs.length * 7 + q.id.length)), [q]);
  const left = useMemo(() => shuffle(q.pairs.map((p) => p.id), seeded(q.pairs.length * 3 + 1)), [q]);
  const [sel, setSel] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [wrong, setWrong] = useState<string | null>(null);
  const misses = useRef<Record<string, string>>({});
  const finished = useRef(false);

  useEffect(() => {
    if (done.length === q.pairs.length && !finished.current) {
      finished.current = true;
      const t = setTimeout(
        () =>
          onDone(
            q.pairs.map((p) => ({ itemId: p.itemId, firstTry: !misses.current[p.id], wrongWith: misses.current[p.id] })),
          ),
        500,
      );
      return () => clearTimeout(t);
    }
  }, [done, q.pairs, onDone]);

  const pick = (rid: string) => {
    if (!sel) return;
    if (rid === sel) {
      setDone((d) => [...d, sel]);
      setSel(null);
    } else {
      const wrongLabel = q.pairs.find((p) => p.id === rid)?.right;
      if (!misses.current[sel]) misses.current[sel] = wrongLabel ?? '';
      setWrong(rid);
      setTimeout(() => setWrong(null), 600);
    }
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="flex flex-col gap-2" dir="ltr">
        {left.map((id) => {
          const p = q.pairs.find((x) => x.id === id)!;
          const isDone = done.includes(id);
          return (
            <button
              key={id}
              type="button"
              disabled={isDone}
              className="option !min-h-14 justify-center !px-2 !text-center"
              data-state={isDone ? 'correct' : sel === id ? 'selected' : undefined}
              aria-pressed={sel === id}
              onClick={() => setSel(id)}
            >
              <En className="text-lg">{p.left}</En>
            </button>
          );
        })}
      </div>
      <div className="flex flex-col gap-2">
        {right.map((id) => {
          const p = q.pairs.find((x) => x.id === id)!;
          const isDone = done.includes(id);
          return (
            <button
              key={id}
              type="button"
              disabled={isDone || !sel}
              className={`option !min-h-14 justify-center !px-2 !text-center !text-base ${wrong === id ? 'anim-shake' : ''}`}
              data-state={isDone ? 'correct' : wrong === id ? 'wrong' : undefined}
              onClick={() => pick(id)}
            >
              {p.right}
            </button>
          );
        })}
      </div>
    </div>
  );
}
