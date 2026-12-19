import type { UserProgress } from '../types';
import { VOCABULARY } from '../data/vocabulary';
import { isMastered } from './learningEngine';

/** Gentle achievements – reward effort, persistence and fixing mistakes. Never removed. */
export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: 'medal' | 'star' | 'ribbon' | 'trophy' | 'heart' | 'pen' | 'ear' | 'book' | 'fire';
  check: (p: UserProgress) => boolean;
}

const vocabStarted = (p: UserProgress) => VOCABULARY.filter((w) => (p.items[`vocab:${w.id}`]?.independentSuccesses ?? 0) > 0).length;

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first-steps', title: 'צעד ראשון', description: 'עניתי על השאלה הראשונה', icon: 'star', check: (p) => p.totalAnswered >= 1 },
  { id: 'words-10', title: '10 מילים', description: 'הצלחתי לבד ב-10 מילים שונות', icon: 'ribbon', check: (p) => vocabStarted(p) >= 10 },
  { id: 'words-47', title: 'כל 47 המילים', description: 'הכרתי את כל 47 המילים', icon: 'trophy', check: (p) => vocabStarted(p) >= 47 },
  { id: 'streak-5', title: 'רצף של 5', description: 'חמש תשובות נכונות ברצף', icon: 'fire', check: (p) => p.bestStreak >= 5 },
  { id: 'first-sentence', title: 'משפט ראשון', description: 'כתבתי משפט ראשון לבד', icon: 'pen', check: (p) => !!p.writingFirstDone },
  { id: 'fixer', title: '{מתקן|מתקנת|מתקנים} טעויות', description: 'תיקנתי טעות שחזרה על עצמה', icon: 'heart', check: (p) => Object.values(p.items).some((i) => (i.fixed ?? 0) > 0 && i.errors >= 2) },
  { id: 'listener', title: 'אוזן קשבת', description: 'השלמתי קטע האזנה', icon: 'ear', check: (p) => Object.keys(p.items).some((k) => k.startsWith('listen:')) },
  { id: 'reader', title: '{קורא נלהב|קוראת נלהבת|קוראים נלהבים}', description: 'השלמתי קטע קריאה', icon: 'book', check: (p) => Object.keys(p.items).some((k) => k.startsWith('read:')) },
  { id: 'exam-done', title: 'מבחן ראשון', description: 'השלמתי מבחן מדמה', icon: 'medal', check: (p) => p.examHistory.length >= 1 },
  {
    id: 'hard-words',
    title: 'ניצחתי את המילים הקשות',
    description: 'חזרתי על כל המילים שהיו לי קשות',
    icon: 'medal',
    check: (p) => {
      const hard = Object.values(p.items).filter((i) => i.id.startsWith('vocab:') && i.errors > 0);
      return hard.length >= 3 && hard.every((i) => i.lastCorrect);
    },
  },
  {
    id: 'master-10',
    title: 'שליטה ב-10 פריטים',
    description: '10 פריטים הגיעו לשליטה מלאה',
    icon: 'trophy',
    check: (p) => Object.values(p.items).filter((i) => isMastered(i)).length >= 10,
  },
  { id: 'rounds-5', title: '{מתמיד|מתמידה|מתמידים}', description: 'השלמתי 5 אימונים', icon: 'ribbon', check: (p) => p.rounds.length >= 5 },
];

/** returns newly unlocked achievement ids (and records them) */
export function updateAchievements(p: UserProgress, now: number): string[] {
  const unlocked: string[] = [];
  for (const a of ACHIEVEMENTS) {
    if (!p.achievements[a.id] && a.check(p)) {
      p.achievements[a.id] = now;
      unlocked.push(a.id);
    }
  }
  return unlocked;
}

/** XP never decreases: +10 independent success, +4 success after help, +3 for every attempt (effort) */
export function xpFor(correct: boolean, hinted: boolean): number {
  if (correct && !hinted) return 10;
  if (correct) return 4;
  return 3;
}

export function level(xp: number): { level: number; into: number; need: number } {
  let lvl = 1;
  let need = 100;
  let rest = xp;
  while (rest >= need) {
    rest -= need;
    lvl += 1;
    need = Math.round(need * 1.25);
  }
  return { level: lvl, into: rest, need };
}
