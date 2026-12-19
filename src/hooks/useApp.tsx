import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Gender, Profile, Settings, ThemeId, UserProgress } from '../types';
import {
  defaultSettings,
  deleteProgress,
  emptyProgress,
  loadCustomAdjectives,
  loadIndex,
  loadProgress,
  loadUi,
  newId,
  onStorageError,
  saveCustomAdjectives,
  saveIndex,
  saveProgress,
  saveUi,
  type IndexData,
  type UiPrefs,
} from '../services/storage';
import type { Adjective } from '../data/adjectives';
import { g } from '../utils/text';
import { israelDate } from '../services/dailyPlan';
import { setPreferredVoice } from '../services/audio';
import { onFlush } from '../services/lifecycle';

interface Toast {
  id: number;
  text: string;
  tone: 'info' | 'success' | 'error';
}

interface AppState {
  index: IndexData;
  profile: Profile | null;
  progress: UserProgress;
  customAdjectives: Adjective[];
  ui: UiPrefs;
  toasts: Toast[];
  /** gendered text for the active user */
  t: (text: string) => string;
  createProfile: (name: string, gender: Gender, theme: ThemeId) => Profile;
  switchProfile: (id: string) => void;
  deleteProfile: (id: string) => void;
  updateProfile: (patch: Partial<Omit<Profile, 'settings'>>) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  /** mutate progress (draft-style) and autosave */
  mutate: (fn: (p: UserProgress) => void) => void;
  replaceProgress: (profile: Profile, p: UserProgress) => void;
  resetProgress: () => void;
  setCustomAdjectives: (list: Adjective[]) => void;
  setUi: (patch: Partial<UiPrefs>) => void;
  toast: (text: string, tone?: Toast['tone']) => void;
  dismissToast: (id: number) => void;
  logout: () => void;
}

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState<IndexData>(() => loadIndex());
  const profile = index.profiles.find((p) => p.id === index.activeId) ?? null;
  const [progress, setProgress] = useState<UserProgress>(() => (index.activeId ? loadProgress(index.activeId) : emptyProgress()));
  const [customAdjectives, setCustomAdjectivesState] = useState<Adjective[]>(() => loadCustomAdjectives());
  const [ui, setUiState] = useState<UiPrefs>(() => loadUi());
  const [toasts, setToasts] = useState<Toast[]>([]);
  const progressRef = useRef(progress);
  const dirty = useRef(false);
  const saveTimer = useRef<number | undefined>(undefined);
  const activeIdRef = useRef(index.activeId);

  const toast = useCallback((text: string, tone: Toast['tone'] = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((ts) => [...ts.slice(-2), { id, text, tone }]);
    window.setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), 4200);
  }, []);
  const dismissToast = useCallback((id: number) => setToasts((ts) => ts.filter((x) => x.id !== id)), []);

  useEffect(() => {
    onStorageError((msg) => toast(msg, 'error'));
    return () => onStorageError(null);
  }, [toast]);

  /* ---------- persistence ---------- */
  const flush = useCallback(() => {
    if (!dirty.current || !activeIdRef.current) return;
    dirty.current = false;
    saveProgress(activeIdRef.current, progressRef.current);
  }, []);

  useEffect(() => onFlush(flush), [flush]);

  useEffect(() => {
    const onHide = () => flush();
    const onVis = () => {
      if (document.visibilityState === 'hidden') flush();
    };
    window.addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('pagehide', onHide);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [flush]);

  const mutate = useCallback(
    (fn: (p: UserProgress) => void) => {
      const next: UserProgress = structuredClone(progressRef.current);
      fn(next);
      progressRef.current = next;
      dirty.current = true;
      setProgress(next);
      window.clearTimeout(saveTimer.current);
      saveTimer.current = window.setTimeout(flush, 300);
    },
    [flush],
  );

  const persistIndex = useCallback((next: IndexData) => {
    setIndex(next);
    saveIndex(next);
  }, []);

  const switchProfile = useCallback(
    (id: string) => {
      flush();
      const next = { ...index, activeId: id };
      activeIdRef.current = id;
      const p = loadProgress(id);
      progressRef.current = p;
      setProgress(p);
      persistIndex(next);
    },
    [index, flush, persistIndex],
  );

  const createProfile = useCallback(
    (name: string, gender: Gender, theme: ThemeId) => {
      flush();
      const p: Profile = { id: newId(), name: name.trim() || 'ליאור', gender, theme, createdAt: Date.now(), settings: defaultSettings() };
      const next: IndexData = { ...index, profiles: [...index.profiles, p], activeId: p.id };
      activeIdRef.current = p.id;
      const fresh = emptyProgress();
      progressRef.current = fresh;
      setProgress(fresh);
      saveProgress(p.id, fresh);
      persistIndex(next);
      return p;
    },
    [index, flush, persistIndex],
  );

  const deleteProfile = useCallback(
    (id: string) => {
      deleteProgress(id);
      const profiles = index.profiles.filter((p) => p.id !== id);
      const activeId = index.activeId === id ? (profiles[0]?.id ?? null) : index.activeId;
      activeIdRef.current = activeId;
      const p = activeId ? loadProgress(activeId) : emptyProgress();
      progressRef.current = p;
      setProgress(p);
      persistIndex({ ...index, profiles, activeId });
    },
    [index, persistIndex],
  );

  const updateProfile = useCallback(
    (patch: Partial<Omit<Profile, 'settings'>>) => {
      if (!profile) return;
      persistIndex({ ...index, profiles: index.profiles.map((p) => (p.id === profile.id ? { ...p, ...patch } : p)) });
    },
    [index, profile, persistIndex],
  );

  const updateSettings = useCallback(
    (patch: Partial<Settings>) => {
      if (!profile) return;
      persistIndex({
        ...index,
        profiles: index.profiles.map((p) => (p.id === profile.id ? { ...p, settings: { ...p.settings, ...patch } } : p)),
      });
    },
    [index, profile, persistIndex],
  );

  const replaceProgress = useCallback(
    (imported: Profile, p: UserProgress) => {
      const exists = index.profiles.some((x) => x.id === imported.id);
      const profiles = exists ? index.profiles.map((x) => (x.id === imported.id ? imported : x)) : [...index.profiles, imported];
      saveProgress(imported.id, p);
      activeIdRef.current = imported.id;
      progressRef.current = p;
      setProgress(p);
      persistIndex({ ...index, profiles, activeId: imported.id });
    },
    [index, persistIndex],
  );

  const resetProgress = useCallback(() => {
    if (!activeIdRef.current) return;
    const fresh = emptyProgress();
    progressRef.current = fresh;
    setProgress(fresh);
    saveProgress(activeIdRef.current, fresh);
  }, []);

  const logout = useCallback(() => {
    flush();
    activeIdRef.current = null;
    persistIndex({ ...index, activeId: null });
  }, [flush, index, persistIndex]);

  const setCustomAdjectives = useCallback((list: Adjective[]) => {
    setCustomAdjectivesState(list);
    saveCustomAdjectives(list);
  }, []);

  const setUi = useCallback((patch: Partial<UiPrefs>) => {
    setUiState((u) => {
      const next = { ...u, ...patch };
      saveUi(next);
      return next;
    });
  }, []);

  /* ---------- active learning time (foreground + recent interaction only) ---------- */
  useEffect(() => {
    if (!profile) return;
    let lastInteraction = Date.now();
    const mark = () => {
      lastInteraction = Date.now();
    };
    const evs = ['pointerdown', 'keydown', 'touchstart', 'scroll'];
    evs.forEach((e) => window.addEventListener(e, mark, { passive: true }));
    const TICK = 15_000;
    const id = window.setInterval(() => {
      const now = Date.now();
      if (document.visibilityState !== 'visible') return;
      if (now - lastInteraction > 60_000) return; // idle – don't count
      const day = israelDate(now);
      const next = structuredClone(progressRef.current);
      next.activeMs += TICK;
      const d = (next.daily[day] ??= { ms: 0, tasks: [], answered: 0 });
      d.ms += TICK;
      progressRef.current = next;
      dirty.current = true;
      setProgress(next);
    }, TICK);
    return () => {
      window.clearInterval(id);
      evs.forEach((e) => window.removeEventListener(e, mark));
      flush();
    };
  }, [profile, flush]);

  /* ---------- theme / motion / text-size on <html> ---------- */
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = profile?.theme ?? 'gym';
    root.dataset.motion = profile && !profile.settings.animations ? 'off' : 'on';
    root.style.setProperty('--text-scale', String(profile?.settings.textScale ?? 1));
    const meta = document.querySelector('meta[name="theme-color"]');
    const color = getComputedStyle(root).getPropertyValue('--c-primary').trim();
    if (meta && color) meta.setAttribute('content', color);
    setPreferredVoice(profile?.settings.voiceURI);
  }, [profile]);

  const t = useCallback((text: string) => g(text, profile?.gender ?? 'n', profile?.name ?? ''), [profile]);

  const value = useMemo<AppState>(
    () => ({
      index,
      profile,
      progress,
      customAdjectives,
      ui,
      toasts,
      t,
      createProfile,
      switchProfile,
      deleteProfile,
      updateProfile,
      updateSettings,
      mutate,
      replaceProgress,
      resetProgress,
      setCustomAdjectives,
      setUi,
      toast,
      dismissToast,
      logout,
    }),
    [index, profile, progress, customAdjectives, ui, toasts, t, createProfile, switchProfile, deleteProfile, updateProfile, updateSettings, mutate, replaceProgress, resetProgress, setCustomAdjectives, setUi, toast, dismissToast, logout],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp outside provider');
  return v;
}

/** convenience for screens that need a profile */
export function useProfile(): Profile {
  const { profile } = useApp();
  if (!profile) throw new Error('no profile');
  return profile;
}
