import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, CircleDashed, Info, Loader2, Sparkles, Volume2, VolumeX, X, AlertTriangle, Square } from 'lucide-react';
import type { MasteryStatus } from '../types';
import { onSpeakingChange, speak, stop, ttsSupported, loadVoices, hasEnglishVoice } from '../services/audio';
import { useApp } from '../hooks/useApp';

/* ------------------------------ text helpers ------------------------------ */

/** English text inside the Hebrew UI: isolated direction + learner font */
export function En({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <bdi dir="ltr" lang="en" className={`font-en ${className}`}>
      {children}
    </bdi>
  );
}

/** Hebrew helper text that may contain {m|f|n} gender tokens */
export function T({ children }: { children: string }) {
  const { t } = useApp();
  return <>{t(children)}</>;
}

/* ------------------------------ layout ------------------------------ */

export function TopBar({ title, back = true, right, onBack }: { title?: ReactNode; back?: boolean; right?: ReactNode; onBack?: () => void }) {
  const nav = useNavigate();
  return (
    <header className="safe-top sticky top-0 z-30 bg-bg/90 backdrop-blur no-print">
      <div className="mx-auto flex h-14 max-w-2xl items-center gap-2 px-3">
        {back && (
          <button
            type="button"
            onClick={() => (onBack ? onBack() : window.history.length > 1 ? nav(-1) : nav('/'))}
            className="btn btn-ghost !min-h-12 !w-12 !p-0"
            aria-label="חזרה"
          >
            <ArrowRight className="h-6 w-6" aria-hidden />
          </button>
        )}
        <h1 className="min-w-0 flex-1 truncate text-lg font-bold text-ink">{title}</h1>
        {right}
      </div>
    </header>
  );
}

export function Page({ children, className = '', nav = true }: { children: ReactNode; className?: string; nav?: boolean }) {
  return <main className={`mx-auto w-full max-w-2xl px-4 ${nav ? 'pb-nav' : 'pb-8'} ${className}`}>{children}</main>;
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 mt-7 flex items-end justify-between gap-2">
      <h2 className="text-lg font-bold text-ink">{children}</h2>
      {action}
    </div>
  );
}

/* ------------------------------ progress ------------------------------ */

export function ProgressBar({ value, label, tone = 'primary', className = '' }: { value: number; label?: string; tone?: 'primary' | 'ok' | 'ribbon' | 'white'; className?: string }) {
  const v = Math.max(0, Math.min(1, value));
  const color = tone === 'ok' ? 'bg-ok' : tone === 'ribbon' ? 'bg-ribbon' : tone === 'white' ? 'bg-white' : 'bg-accent';
  return (
    <div
      className={`h-2.5 w-full overflow-hidden rounded-full ${tone === 'white' ? 'bg-white/25' : 'bg-soft'} ${className}`}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(v * 100)}
      aria-label={label}
    >
      <div className={`h-full rounded-full ${color} transition-[width] duration-500`} style={{ width: `${v * 100}%` }} />
    </div>
  );
}

export function Ring({ value, size = 64, stroke = 7, children, label, light = false }: { value: number | null; size?: number; stroke?: number; children?: ReactNode; label?: string; light?: boolean }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = value == null ? 0 : Math.max(0, Math.min(1, value));
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }} role="img" aria-label={label}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={light ? 'rgba(255,255,255,.25)' : 'var(--c-soft)'} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={light ? '#fff' : 'var(--c-accent)'}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v)}
          style={{ transition: 'stroke-dashoffset .6s ease' }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">{children}</div>
    </div>
  );
}

const STATUS: Record<MasteryStatus, { label: string; cls: string; icon: ReactNode }> = {
  new: { label: 'טרם נלמד', cls: 'bg-[#EEEDF4] text-muted', icon: <CircleDashed className="h-3.5 w-3.5" aria-hidden /> },
  weak: { label: 'דורש חיזוק', cls: 'bg-warn-soft text-warn', icon: <AlertTriangle className="h-3.5 w-3.5" aria-hidden /> },
  learning: { label: 'בתהליך למידה', cls: 'bg-soft text-primary-ink', icon: <Sparkles className="h-3.5 w-3.5" aria-hidden /> },
  mastered: { label: 'שולט/ת בחומר', cls: 'bg-ok-soft text-ok', icon: <CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> },
};

export function StatusBadge({ status }: { status: MasteryStatus }) {
  const { t } = useApp();
  const s = STATUS[status];
  const label = status === 'mastered' ? t('{שולט|שולטת|שליטה} בחומר') : s.label;
  return (
    <span className={`chip ${s.cls}`}>
      {s.icon}
      {label}
    </span>
  );
}

/* ------------------------------ audio ------------------------------ */

export function SpeakButton({
  text,
  label = 'השמעה',
  size = 'md',
  rate,
  className = '',
  onDone,
}: {
  text: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  rate?: number;
  className?: string;
  onDone?: (ok: boolean) => void;
}) {
  const { profile, toast } = useApp();
  const [busy, setBusy] = useState(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const dims = size === 'lg' ? 'h-16 w-16' : size === 'sm' ? 'h-12 w-12' : 'h-14 w-14';
  const icon = size === 'lg' ? 'h-8 w-8' : 'h-6 w-6';
  const supported = ttsSupported();
  return (
    <button
      type="button"
      className={`grid ${dims} shrink-0 place-items-center rounded-full bg-soft text-primary transition active:scale-95 disabled:opacity-40 ${busy ? 'ring-4 ring-accent/30' : ''} ${className}`}
      aria-label={supported ? label : 'השמעה אינה זמינה במכשיר הזה'}
      title={supported ? label : 'השמעה אינה זמינה'}
      onClick={async () => {
        if (busy) {
          stop();
          setBusy(false);
          return;
        }
        if (!supported) {
          toast('ההשמעה אינה זמינה בדפדפן הזה. אפשר להמשיך בלי שמע.', 'info');
          return;
        }
        setBusy(true);
        await loadVoices();
        if (!hasEnglishVoice()) {
          setBusy(false);
          toast('לא נמצא קול באנגלית במכשיר. אפשר להוסיף קול אנגלי בהגדרות המכשיר.', 'info');
          onDone?.(false);
          return;
        }
        const ok = await speak(text, { rate: rate ?? profile?.settings.rate ?? 0.9 });
        if (mounted.current) setBusy(false);
        onDone?.(ok);
      }}
    >
      {busy ? <Square className="h-5 w-5" aria-hidden /> : supported ? <Volume2 className={icon} aria-hidden /> : <VolumeX className={icon} aria-hidden />}
    </button>
  );
}

/** global: stop speech whenever the route changes */
export function useStopSpeechOnUnmount() {
  useEffect(() => () => stop(), []);
}

export function useSpeaking(): boolean {
  const [s, setS] = useState(false);
  useEffect(() => onSpeakingChange(setS), []);
  return s;
}

/* ------------------------------ overlays ------------------------------ */

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    ref.current?.focus();
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : undefined}>
      <button type="button" className="absolute inset-0 bg-[#20243a]/45" aria-label="סגירה" onClick={onClose} />
      <div
        ref={ref}
        tabIndex={-1}
        className="safe-bottom anim-rise relative max-h-[88dvh] w-full max-w-lg overflow-y-auto rounded-t-[1.75rem] bg-white p-5 shadow-[var(--shadow-pop)] sm:rounded-[1.75rem]"
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <h2 className="text-xl font-bold">{title}</h2>
          <button type="button" className="btn btn-ghost !min-h-12 !w-12 !p-0" onClick={onClose} aria-label="סגירה">
            <X className="h-6 w-6" aria-hidden />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Toasts() {
  const { toasts, dismissToast } = useApp();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] flex flex-col items-center gap-2 p-3 safe-top" aria-live="polite">
      {toasts.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => dismissToast(t.id)}
          className={`anim-pop pointer-events-auto flex max-w-md items-center gap-2 rounded-2xl px-4 py-3 text-start text-sm font-semibold shadow-[var(--shadow-pop)] ${
            t.tone === 'error' ? 'bg-bad text-white' : t.tone === 'success' ? 'bg-ok text-white' : 'bg-ink text-white'
          }`}
        >
          <Info className="h-5 w-5 shrink-0" aria-hidden />
          {t.text}
        </button>
      ))}
    </div>
  );
}

export function Spinner({ label = 'טוען…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-muted" role="status">
      <Loader2 className="anim-spin h-8 w-8 text-accent" aria-hidden />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({ title, text, action, art }: { title: string; text?: string; action?: ReactNode; art?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-10 text-center">
      {art}
      <h3 className="text-lg font-bold">{title}</h3>
      {text && <p className="max-w-sm text-muted">{text}</p>}
      {action}
    </div>
  );
}

/* ------------------------------ celebration ------------------------------ */

export function Confetti({ show }: { show: boolean }) {
  const { profile } = useApp();
  if (!show || profile?.settings.animations === false) return null;
  const colors = ['#7957D5', '#FF6FA8', '#FFC94D', '#2F9E44', '#3B82F6'];
  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden>
      {Array.from({ length: 36 }).map((_, i) => (
        <span
          key={i}
          className="absolute top-0 block h-3 w-2 rounded-sm"
          style={{
            left: `${(i * 37) % 100}%`,
            background: colors[i % colors.length],
            animation: `confetti ${1.6 + (i % 5) * 0.25}s ease-in ${(i % 7) * 0.06}s both`,
            ['--dx' as string]: `${((i % 9) - 4) * 12}px`,
          }}
        />
      ))}
    </div>
  );
}

export function Pill({ children, tone = 'soft' }: { children: ReactNode; tone?: 'soft' | 'white' | 'ok' | 'warn' }) {
  const cls = tone === 'white' ? 'bg-white/20 text-white' : tone === 'ok' ? 'bg-ok-soft text-ok' : tone === 'warn' ? 'bg-warn-soft text-warn' : 'bg-soft text-primary-ink';
  return <span className={`chip ${cls}`}>{children}</span>;
}
