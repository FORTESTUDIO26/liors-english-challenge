import type { Profile, Settings, UserProgress } from '../types';
import type { Adjective } from '../data/adjectives';

/**
 * Local storage layer.
 *  - every profile has its own progress key (data separation)
 *  - versioned schema with migrations (updates never wipe progress)
 *  - corrupted JSON is backed up and replaced by a fresh structure
 *  - quota / private-mode errors are reported, never thrown at the UI
 */

export const SCHEMA_VERSION = 2;
const PREFIX = 'lec';
export const KEYS = {
  index: `${PREFIX}:index`,
  progress: (id: string) => `${PREFIX}:progress:${id}`,
  adjectives: `${PREFIX}:adjectives`,
  ui: `${PREFIX}:ui`,
};

export interface IndexData {
  version: number;
  profiles: Profile[];
  activeId: string | null;
}

export interface UiPrefs {
  installDismissed?: boolean;
  audioChecked?: boolean;
  splashSeen?: boolean;
}

type ErrorListener = (msg: string) => void;
let errorListener: ErrorListener | null = null;
export function onStorageError(fn: ErrorListener | null) {
  errorListener = fn;
}

function report(msg: string) {
  if (errorListener) errorListener(msg);
}

export function storageAvailable(): boolean {
  try {
    const k = `${PREFIX}:probe`;
    localStorage.setItem(k, '1');
    localStorage.removeItem(k);
    return true;
  } catch {
    return false;
  }
}

function readJSON<T>(key: string): { ok: true; value: T | null } | { ok: false } {
  let raw: string | null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    report('לא ניתן לקרוא נתונים מהמכשיר.');
    return { ok: true, value: null };
  }
  if (raw == null) return { ok: true, value: null };
  try {
    return { ok: true, value: JSON.parse(raw) as T };
  } catch {
    // keep a backup of the broken data, then continue with fresh data
    try {
      localStorage.setItem(`${PREFIX}:corrupt:${key}:${Date.now()}`, raw);
    } catch {
      /* ignore */
    }
    return { ok: false };
  }
}

function writeJSON(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    report('השמירה במכשיר נכשלה (ייתכן שהאחסון מלא או חסום). ההתקדמות נשמרת זמנית עד לסגירת האפליקציה.');
    return false;
  }
}

/* ------------------------------ defaults ------------------------------ */

export const DEFAULT_EXAM_DATE = '2026-12-22';

export function defaultSettings(): Settings {
  return { examDate: DEFAULT_EXAM_DATE, sessionMinutes: 15, sound: true, animations: true, textScale: 1, rate: 0.9 };
}

export function emptyProgress(): UserProgress {
  return {
    version: SCHEMA_VERSION,
    items: {},
    xp: 0,
    stars: 0,
    achievements: {},
    exams: {},
    examHistory: [],
    rounds: [],
    activeMs: 0,
    daily: {},
    session: { id: '', lastActive: 0 },
    totalAnswered: 0,
    totalCorrect: 0,
    bestStreak: 0,
  };
}

/* ------------------------------ migrations ------------------------------ */

/** v1 → v2: added `daily`, `bestStreak`, `examHistory` and settings.rate */
export function migrateProgress(data: unknown): UserProgress {
  const base = emptyProgress();
  if (!data || typeof data !== 'object') return base;
  const d = data as Partial<UserProgress> & { version?: number };
  const merged: UserProgress = {
    ...base,
    ...d,
    items: d.items && typeof d.items === 'object' ? d.items : {},
    achievements: d.achievements ?? {},
    exams: d.exams ?? {},
    examHistory: Array.isArray(d.examHistory) ? d.examHistory : [],
    rounds: Array.isArray(d.rounds) ? d.rounds : [],
    daily: d.daily ?? {},
    session: d.session ?? { id: '', lastActive: 0 },
    version: SCHEMA_VERSION,
  };
  // sanitize item records (fill new fields)
  for (const [id, it] of Object.entries(merged.items)) {
    if (!it || typeof it !== 'object') {
      delete merged.items[id];
      continue;
    }
    merged.items[id] = {
      id,
      attempts: it.attempts ?? 0,
      successes: it.successes ?? 0,
      errors: it.errors ?? 0,
      firstTrySuccesses: it.firstTrySuccesses ?? 0,
      independentSuccesses: it.independentSuccesses ?? 0,
      hintsUsed: it.hintsUsed ?? 0,
      lastAt: it.lastAt ?? 0,
      lastCorrect: it.lastCorrect ?? false,
      streak: it.streak ?? 0,
      sessions: Array.isArray(it.sessions) ? it.sessions : [],
      indepSessions: Array.isArray(it.indepSessions) ? it.indepSessions : [],
      modes: Array.isArray(it.modes) ? it.modes : [],
      recent: Array.isArray(it.recent) ? it.recent : [],
      dueAt: it.dueAt ?? 0,
      wrongAnswers: Array.isArray(it.wrongAnswers) ? it.wrongAnswers : [],
      lastQuestionId: it.lastQuestionId,
      lastScore: it.lastScore,
      bestScore: it.bestScore,
      fixed: it.fixed,
    };
  }
  return merged;
}

export function migrateIndex(data: unknown): IndexData {
  const empty: IndexData = { version: SCHEMA_VERSION, profiles: [], activeId: null };
  if (!data || typeof data !== 'object') return empty;
  const d = data as Partial<IndexData>;
  const profiles = Array.isArray(d.profiles)
    ? d.profiles
        .filter((p): p is Profile => !!p && typeof p === 'object' && typeof (p as Profile).id === 'string')
        .map((p) => ({ ...p, settings: { ...defaultSettings(), ...(p.settings ?? {}) } }))
    : [];
  const activeId = profiles.some((p) => p.id === d.activeId) ? (d.activeId as string) : (profiles[0]?.id ?? null);
  return { version: SCHEMA_VERSION, profiles, activeId };
}

/* ------------------------------ public API ------------------------------ */

export function loadIndex(): IndexData {
  const r = readJSON<IndexData>(KEYS.index);
  if (!r.ok) {
    report('נמצאו נתונים פגומים. נשמר גיבוי והאפליקציה ממשיכה עם נתונים חדשים.');
    return migrateIndex(null);
  }
  return migrateIndex(r.value);
}

export function saveIndex(idx: IndexData): boolean {
  return writeJSON(KEYS.index, idx);
}

export function loadProgress(profileId: string): UserProgress {
  const r = readJSON<UserProgress>(KEYS.progress(profileId));
  if (!r.ok) {
    report('נתוני ההתקדמות היו פגומים. נשמר גיבוי ונפתח קובץ התקדמות חדש.');
    return emptyProgress();
  }
  return migrateProgress(r.value);
}

export function saveProgress(profileId: string, p: UserProgress): boolean {
  return writeJSON(KEYS.progress(profileId), p);
}

export function deleteProgress(profileId: string) {
  try {
    localStorage.removeItem(KEYS.progress(profileId));
  } catch {
    /* ignore */
  }
}

export function loadCustomAdjectives(): Adjective[] {
  const r = readJSON<Adjective[]>(KEYS.adjectives);
  if (!r.ok || !Array.isArray(r.value)) return [];
  return r.value.filter((a) => a && typeof a.en === 'string' && typeof a.he === 'string');
}

export function saveCustomAdjectives(list: Adjective[]) {
  writeJSON(KEYS.adjectives, list);
}

export function loadUi(): UiPrefs {
  const r = readJSON<UiPrefs>(KEYS.ui);
  return (r.ok && r.value) || {};
}

export function saveUi(ui: UiPrefs) {
  writeJSON(KEYS.ui, ui);
}

/* ------------------------------ export / import ------------------------------ */

export interface ExportFile {
  app: 'liors-english-challenge';
  version: number;
  exportedAt: string;
  profile: Profile;
  progress: UserProgress;
}

export function exportData(profile: Profile, progress: UserProgress): string {
  const file: ExportFile = {
    app: 'liors-english-challenge',
    version: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    profile,
    progress,
  };
  return JSON.stringify(file, null, 2);
}

export function parseImport(text: string): { ok: true; data: ExportFile } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: 'הקובץ אינו קובץ JSON תקין.' };
  }
  const d = parsed as Partial<ExportFile>;
  if (!d || d.app !== 'liors-english-challenge' || !d.profile || !d.progress) {
    return { ok: false, error: 'הקובץ לא נוצר באפליקציה הזאת.' };
  }
  const idx = migrateIndex({ profiles: [d.profile], activeId: d.profile.id });
  if (!idx.profiles.length) return { ok: false, error: 'פרטי הפרופיל בקובץ חסרים.' };
  return {
    ok: true,
    data: { app: 'liors-english-challenge', version: SCHEMA_VERSION, exportedAt: d.exportedAt ?? '', profile: idx.profiles[0], progress: migrateProgress(d.progress) },
  };
}

export function newId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}
