import type { ReactNode } from 'react';
import { CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import type { WritingTask } from '../../types';
import type { CheckResult } from '../../services/writingChecker';
import { En, SpeakButton } from '../../components/ui';
import { useApp } from '../../hooks/useApp';

/** Bottom feedback sheet shown after answering */
export function Feedback({ correct, lines, explain, model, actions }: { correct: boolean; lines: string[]; explain?: string; model?: string; actions: ReactNode }) {
  const [head, ...rest] = lines;
  return (
    <div className="safe-bottom fixed inset-x-0 bottom-0 z-30">
      <div
        className={`anim-rise mx-auto max-w-2xl rounded-t-[1.75rem] border-t-4 px-5 pb-4 pt-4 shadow-[var(--shadow-pop)] ${correct ? 'border-ok bg-[#f2fbf6]' : 'border-[#e8a33d] bg-[#fff9ef]'}`}
        role="status"
        aria-live="assertive"
      >
        <div className="flex items-start gap-3">
          {correct ? <CheckCircle2 className="mt-0.5 h-7 w-7 shrink-0 text-ok" aria-hidden /> : <HelpCircle className="mt-0.5 h-7 w-7 shrink-0 text-warn" aria-hidden />}
          <div className="max-h-[38dvh] min-w-0 flex-1 overflow-y-auto">
            <p className={`text-lg font-bold ${correct ? 'text-ok' : 'text-warn'}`}>{head}</p>
            {rest.filter(Boolean).map((l, i) => (
              <p key={i} className="mt-1 leading-relaxed text-ink">
                <MixedText text={l} />
              </p>
            ))}
            {explain && (
              <p className="mt-1 text-sm leading-relaxed text-muted">
                <MixedText text={explain} />
              </p>
            )}
            {model && (
              <div className="mt-2 flex items-center gap-2">
                <En className="text-lg font-bold">{model}</En>
                <SpeakButton text={model} size="sm" label="השמעת המשפט" />
              </div>
            )}
          </div>
        </div>
        <div className="mt-3 flex gap-2">{actions}</div>
      </div>
    </div>
  );
}

/**
 * Hebrew text that contains English words: wrap Latin runs in <bdi dir=ltr>
 * so punctuation and word order never get mixed up.
 */
export function MixedText({ text }: { text: string }) {
  const parts = text.split(/([A-Za-z][A-Za-z'’ .,!?/-]*[A-Za-z.!?']|[A-Za-z])/g);
  return (
    <>
      {parts.map((p, i) => {
        if (!/[A-Za-z]/.test(p)) return <span key={i}>{p}</span>;
        // a full English sentence keeps its punctuation; a word inside Hebrew text does not
        const isSentence = /^[A-Z]/.test(p) && p.trim().split(/\s+/).length >= 3 && /[.!?]$/.test(p);
        const m = /^(.*?)([.,!?]+)$/.exec(p);
        if (m && !isSentence) {
          return (
            <span key={i}>
              <bdi dir="ltr" lang="en" className="font-en font-semibold">
                {m[1]}
              </bdi>
              {m[2]}
            </span>
          );
        }
        return (
          <bdi key={i} dir="ltr" lang="en" className="font-en font-semibold">
            {p}
          </bdi>
        );
      })}
    </>
  );
}

/** Part-by-part analysis of a written sentence */
export function WriteAnalysis({ result, task }: { result: CheckResult; task: WritingTask }) {
  const { t } = useApp();
  const has = (c: string) => result.issues.includes(c as never);
  const parts: { label: string; ok: boolean; warn?: boolean }[] = [
    { label: 'מי? (כינוי גוף)', ok: !has('pronoun_wrong') && !has('pronoun_missing'), warn: has('pronoun_spelling') },
    { label: 'am / is / are', ok: !has('verb_missing') && !has('verb_agreement') && !has('amnt'), warn: has('verb_spelling') },
  ];
  if (task.negative || result.parsed.negative) parts.push({ label: 'not', ok: !has('neg_missing') && !has('neg_extra') && !has('neg_position') });
  parts.push({ label: 'מילת תיאור', ok: !has('adj_missing') && !has('adj_wrong') && !has('adj_unknown'), warn: has('adj_spelling') });
  parts.push({ label: 'סדר מילים', ok: !has('order') });
  parts.push({ label: 'אות גדולה ונקודה', ok: !has('capital') && !has('period'), warn: has('capital') || has('period') });
  return (
    <ul className="flex flex-wrap justify-center gap-2" aria-label={t('בדיקת חלקי המשפט')}>
      {parts.map((p) => (
        <li
          key={p.label}
          className={`chip !py-1.5 ${p.ok && !p.warn ? 'bg-ok-soft text-ok' : p.ok || p.warn ? 'bg-warn-soft text-warn' : 'bg-bad-soft text-bad'}`}
        >
          {p.ok && !p.warn ? <CheckCircle2 className="h-4 w-4" aria-hidden /> : p.ok || p.warn ? <HelpCircle className="h-4 w-4" aria-hidden /> : <XCircle className="h-4 w-4" aria-hidden />}
          {p.label}
          <span className="sr-only">{p.ok && !p.warn ? 'תקין' : p.warn ? 'כמעט – שימו לב' : 'לבדיקה'}</span>
        </li>
      ))}
    </ul>
  );
}
