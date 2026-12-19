import { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { RefreshCw } from 'lucide-react';
import { flushBeforeReload } from '../services/lifecycle';

/**
 * "New version available" banner. Updating only swaps the cached app files –
 * progress lives in localStorage and is never touched by the service worker.
 */
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_url, reg) {
      if (!reg) return;
      // check for updates every hour while the app is open
      setInterval(() => reg.update().catch(() => undefined), 60 * 60 * 1000);
    },
  });
  if (!needRefresh) return null;
  return (
    <div className="no-print fixed inset-x-3 bottom-24 z-50 mx-auto flex max-w-md items-center gap-3 rounded-2xl bg-ink p-3 text-white shadow-[var(--shadow-pop)] safe-bottom" role="status">
      <RefreshCw className="h-5 w-5 shrink-0" aria-hidden />
      <p className="flex-1 text-sm font-semibold">גרסה חדשה זמינה. ההתקדמות שלך שמורה.</p>
      <button type="button" className="btn btn-white !min-h-11 !px-4 text-sm" onClick={() => {
        flushBeforeReload();
        updateServiceWorker(true);
      }}>
        עדכון
      </button>
      <button type="button" className="btn !min-h-11 !px-3 text-sm text-white/80" onClick={() => setNeedRefresh(false)}>
        אחר כך
      </button>
    </div>
  );
}

interface BIPEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

let deferred: BIPEvent | null = null;
const subs = new Set<() => void>();
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as BIPEvent;
    subs.forEach((f) => f());
  });
}

/** Android / desktop Chrome install prompt (when the browser supports it) */
export function useInstallPrompt() {
  const [can, setCan] = useState(!!deferred);
  useEffect(() => {
    const f = () => setCan(!!deferred);
    subs.add(f);
    return () => {
      subs.delete(f);
    };
  }, []);
  return {
    canPrompt: can,
    prompt: async () => {
      if (!deferred) return false;
      await deferred.prompt();
      const r = await deferred.userChoice;
      deferred = null;
      setCan(false);
      return r.outcome === 'accepted';
    },
  };
}

export function isStandalone(): boolean {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

export function isIOS(): boolean {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}
