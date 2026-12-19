import { useMemo, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, RefreshCw, Sparkles, Star } from 'lucide-react';
import type { Question } from '../../types';
import { useApp } from '../../hooks/useApp';
import { Mascot, Medal } from '../../components/illustrations/Mascot';
import { Confetti } from '../../components/ui';
import { itemInfo, TOPIC_TITLES, topicOf } from '../labels';
import { ACHIEVEMENTS } from '../../services/achievements';
import { buildPlan, nextTask } from '../../services/dailyPlan';
import { withTask } from '../../screens/Home';
import { MixedText } from './Feedback';

export interface RoundItemResult {
  q: Question;
  correct: boolean;
  hinted: boolean;
  wrong?: string;
  fixed?: boolean;
}

export function RoundSummary({
  title,
  results,
  xp,
  unlocked,
  onExit,
  onRestart,
}: {
  title: string;
  results: RoundItemResult[];
  xp: number;
  unlocked: string[];
  onExit: () => void;
  onRestart?: () => void;
}) {
  const { t, progress, profile } = useApp();
  const nav = useNavigate();
  const total = results.length;
  const correct = results.filter((r) => r.correct).length;
  const ratio = total ? correct / total : 0;

  const topics = useMemo(() => [...new Set(results.map((r) => TOPIC_TITLES[topicOf(r.q.itemId)]))], [results]);
  const good = useMemo(() => uniqueBy(results.filter((r) => r.correct && !r.hinted), (r) => r.q.itemId).slice(0, 6), [results]);
  const toFix = useMemo(() => uniqueBy(results.filter((r) => !r.correct), (r) => r.q.itemId).slice(0, 6), [results]);
  const plan = profile ? buildPlan(progress, profile.settings.examDate, profile.settings.sessionMinutes) : null;
  const next = plan ? nextTask(plan) : null;

  return (
    <main className="safe-top mx-auto flex min-h-dvh max-w-2xl flex-col px-4 pb-10">
      <Confetti show={ratio >= 0.7} />
      <div className="mt-8 flex flex-col items-center text-center">
        <div className="relative">
          <Mascot theme={profile?.theme} mood="cheer" className="h-28 w-28" float />
          {ratio >= 0.7 && <Medal className="absolute -bottom-2 -left-6 h-14 w-14" />}
        </div>
        <h1 className="mt-4 text-2xl font-extrabold">{ratio >= 0.8 ? t('אימון מצוין!') : ratio >= 0.5 ? t('{עבדת|עבדת|עבדתם} יפה!') : t('כל הכבוד על ההתמדה!')}</h1>
        <p className="mt-1 text-muted">{title}</p>
        <div className="mt-4 flex gap-3">
          <span className="chip bg-soft !px-4 !py-2 text-base text-primary-ink">
            {correct}/{total} בניסיון ראשון
          </span>
          <span className="chip bg-warn-soft !px-4 !py-2 text-base text-warn">
            <Star className="h-4 w-4" aria-hidden fill="currentColor" /> +{xp} נקודות
          </span>
        </div>
      </div>

      {unlocked.length > 0 && (
        <div className="card anim-pop mt-6 p-4">
          <h2 className="flex items-center gap-2 font-bold">
            <Sparkles className="h-5 w-5 text-accent" aria-hidden /> הישג חדש!
          </h2>
          <ul className="mt-2 flex flex-col gap-2">
            {unlocked.map((id) => {
              const a = ACHIEVEMENTS.find((x) => x.id === id)!;
              return (
                <li key={id} className="flex items-center gap-3">
                  <Medal className="h-10 w-10" tone="violet" />
                  <span>
                    <span className="block font-bold">{t(a.title)}</span>
                    <span className="block text-sm text-muted">{t(a.description)}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="mt-6 grid gap-3">
        <SummaryCard title="מה {למדתי|למדתי|למדנו}">{topics.join(' · ') || '—'}</SummaryCard>
        <SummaryCard title="במה {הצלחתי|הצלחתי|הצלחנו}">
          {good.length ? (
            <ul className="flex flex-wrap gap-2">
              {good.map((r) => (
                <li key={r.q.itemId} className="chip bg-ok-soft text-ok">
                  <MixedText text={itemInfo(r.q.itemId).title} />
                </li>
              ))}
            </ul>
          ) : (
            t('בפעם הבאה {נצליח|נצליח|נצליח} עוד יותר – כל תרגול מקדם!')
          )}
        </SummaryCard>
        <SummaryCard title="מה כדאי לחזק">
          {toFix.length ? (
            <ul className="flex flex-col gap-2">
              {toFix.map((r) => {
                const info = itemInfo(r.q.itemId);
                return (
                  <li key={r.q.itemId} className="rounded-xl bg-warn-soft/60 p-2 text-sm">
                    <strong className="block">
                      <MixedText text={info.title} />
                    </strong>
                    <span className="text-muted">
                      <MixedText text={info.rule} />
                    </span>
                    {r.fixed && <span className="ms-1 font-semibold text-ok"> · {t('{תיקנת|תיקנת|תיקנתם} בניסיון השני!')}</span>}
                  </li>
                );
              })}
            </ul>
          ) : (
            'אין טעויות בסבב הזה – מצוין!'
          )}
        </SummaryCard>
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {next && (
          <button type="button" className="btn btn-primary" onClick={() => nav(withTask(next.route, next.id), { replace: true })}>
            המשימה הבאה: {next.title} <ArrowLeft className="h-5 w-5" aria-hidden />
          </button>
        )}
        {onRestart && (
          <button type="button" className="btn btn-soft" onClick={onRestart}>
            <RefreshCw className="h-5 w-5" aria-hidden /> עוד סבב
          </button>
        )}
        <button type="button" className="btn btn-ghost" onClick={onExit}>
          חזרה
        </button>
      </div>
    </main>
  );
}

function SummaryCard({ title, children }: { title: string; children: ReactNode }) {
  const { t } = useApp();
  return (
    <section className="card p-4">
      <h2 className="mb-2 font-bold">{t(title)}</h2>
      <div className="text-ink">{children}</div>
    </section>
  );
}

function uniqueBy<T>(arr: T[], key: (x: T) => string): T[] {
  const seen = new Set<string>();
  return arr.filter((x) => {
    const k = key(x);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}
