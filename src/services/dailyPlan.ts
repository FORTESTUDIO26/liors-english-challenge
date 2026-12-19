import type { UserProgress } from '../types';
import { LISTENING_PRACTICE } from '../data/listening';
import { READING_PRACTICE } from '../data/reading';
import { readiness } from './readiness';

/* ------------------------------ dates (Israel) ------------------------------ */

export const TIME_ZONE = 'Asia/Jerusalem';

/** YYYY-MM-DD of an instant in Israel */
export function israelDate(now: number | Date = Date.now()): string {
  const d = typeof now === 'number' ? new Date(now) : now;
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

export function israelHour(now: number = Date.now()): number {
  const h = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, hour: '2-digit', hour12: false }).format(new Date(now));
  return Number(h) % 24;
}

/** whole calendar days between two YYYY-MM-DD dates */
export function daysBetween(fromYmd: string, toYmd: string): number {
  const [y1, m1, d1] = fromYmd.split('-').map(Number);
  const [y2, m2, d2] = toYmd.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}

export function daysUntilExam(examDate: string, now: number = Date.now()): number {
  return daysBetween(israelDate(now), examDate);
}

export function formatHebDate(ymd: string): string {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Intl.DateTimeFormat('he-IL', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, d)));
}

export function greeting(now: number = Date.now()): string {
  const h = israelHour(now);
  if (h >= 5 && h < 12) return 'בוקר טוב';
  if (h >= 12 && h < 17) return 'צהריים טובים';
  if (h >= 17 && h < 21) return 'ערב טוב';
  return 'לילה טוב';
}

/* ------------------------------ plan ------------------------------ */

export interface PlanTask {
  id: string;
  title: string;
  subtitle: string;
  route: string;
  minutes: number;
  icon: string;
}

export type PlanPhase = 'regular' | 'day-1' | 'day-2' | 'last-day' | 'exam-day' | 'after';

export interface DailyPlan {
  daysLeft: number;
  phase: PlanPhase;
  title: string;
  tasks: PlanTask[];
  /** tasks that fit in today's chosen training time */
  today: PlanTask[];
  done: string[];
}

function nextPassage(p: UserProgress, kind: 'listen' | 'read'): string {
  const list = kind === 'listen' ? LISTENING_PRACTICE : READING_PRACTICE;
  const notDone = list.find((x) => !p.items[`${kind}:${x.id}`]);
  if (notDone) return notDone.id;
  const weakest = [...list].sort((a, b) => (p.items[`${kind}:${a.id}`]?.lastScore ?? 0) - (p.items[`${kind}:${b.id}`]?.lastScore ?? 0))[0];
  return weakest.id;
}

export function buildPlan(p: UserProgress, examDate: string, minutes: number, now: number = Date.now()): DailyPlan {
  const daysLeft = daysUntilExam(examDate, now);
  const today = israelDate(now);
  const done = p.daily[today]?.tasks ?? [];
  const L = nextPassage(p, 'listen');
  const R = nextPassage(p, 'read');
  let phase: PlanPhase;
  let title: string;
  let tasks: PlanTask[];

  if (daysLeft < 0) {
    phase = 'after';
    title = 'תרגול חופשי';
    tasks = [
      { id: 'free-mix', title: 'אימון מעורב', subtitle: 'שאלות מכל הנושאים', route: '/run/daily', minutes: 8, icon: 'sparkles' },
      { id: 'free-mistakes', title: 'חיזוק טעויות', subtitle: 'מה שעוד קשה', route: '/run/mistakes', minutes: 5, icon: 'refresh' },
      { id: 'free-read', title: 'קטע קריאה', subtitle: 'קריאה והבנה', route: `/reading/${R}`, minutes: 7, icon: 'book' },
    ];
  } else if (daysLeft === 0) {
    phase = 'exam-day';
    title = 'בוקר המבחן – חזרה קצרה';
    tasks = [
      { id: 'morning-words', title: 'המילים הקשות', subtitle: '5 מילים שכדאי לרענן', route: '/run/morning-words', minutes: 3, icon: 'cards' },
      { id: 'morning-rules', title: 'תזכורת: am / is / are', subtitle: 'הכלל בדקה אחת', route: '/grammar?stage=0', minutes: 2, icon: 'sparkles' },
      { id: 'morning-write', title: 'שני משפטי תיאור', subtitle: 'כתיבה קצרה', route: '/run/morning-write', minutes: 4, icon: 'pen' },
    ];
  } else if (daysLeft === 1) {
    phase = 'last-day';
    title = 'יום אחרון לפני המבחן';
    tasks = [
      { id: 'last-review', title: 'חזרה ממוקדת', subtitle: 'החומר שעוד דורש חיזוק', route: '/run/daily', minutes: 6, icon: 'target' },
      { id: 'last-exam', title: 'מבחן לדוגמה', subtitle: 'סימולציה מלאה', route: '/exam', minutes: 25, icon: 'trophy' },
      { id: 'last-mistakes', title: 'ניתוח טעויות', subtitle: 'מה כדאי לבדוק שוב', route: '/mistakes', minutes: 4, icon: 'search' },
      { id: 'last-weak', title: 'תרגול נושאים חלשים', subtitle: '5 דקות לחיזוק', route: '/run/mistakes', minutes: 5, icon: 'refresh' },
    ];
  } else if (daysLeft === 2) {
    phase = 'day-2';
    title = 'יום אימון שני';
    tasks = [
      { id: 'd2-vocab', title: 'אוצר מילים: עמודים 34 ו-42', subtitle: 'The New Flat · A Birthday in Brazil', route: '/run/vocab?pages=34,42', minutes: 6, icon: 'cards' },
      { id: 'd2-neg', title: 'משפטי שלילה', subtitle: 'am not · isn’t · aren’t', route: '/run/tobe?focus=neg', minutes: 5, icon: 'minus' },
      { id: 'd2-write', title: 'כתיבת משפטי תיאור', subtitle: 'מי? + am/is/are + תיאור', route: '/run/writing', minutes: 6, icon: 'pen' },
      { id: 'd2-read', title: 'קטע הבנת הנקרא', subtitle: 'קריאה ושאלות', route: `/reading/${R}`, minutes: 7, icon: 'book' },
      { id: 'd2-weak', title: 'חזרה על מילים חלשות', subtitle: 'מילים שדורשות חיזוק', route: '/run/weak-vocab', minutes: 4, icon: 'refresh' },
    ];
  } else if (daysLeft === 3) {
    phase = 'day-1';
    title = 'יום אימון ראשון';
    tasks = [
      { id: 'd1-diag', title: 'אבחון קצר', subtitle: 'נבדוק מה כבר ידוע', route: '/run/diagnostic', minutes: 4, icon: 'search' },
      { id: 'd1-vocab', title: 'אוצר מילים: עמודים 20 ו-26', subtitle: 'Meet Emma · Cool Schools', route: '/run/vocab?pages=20,26', minutes: 6, icon: 'cards' },
      { id: 'd1-pron', title: 'כינויי גוף', subtitle: 'I · You · He · She · It · We · They', route: '/run/pronouns', minutes: 5, icon: 'users' },
      { id: 'd1-aff', title: 'To Be – משפטי חיוב', subtitle: 'am · is · are', route: '/run/tobe?focus=aff', minutes: 5, icon: 'plus' },
      { id: 'd1-listen', title: 'קטע האזנה קצר', subtitle: 'מקשיבים ומבינים', route: `/listening/${L}`, minutes: 5, icon: 'headphones' },
    ];
  } else {
    phase = 'regular';
    title = 'האימון של היום';
    // regular days: focus on the weakest domains + something new
    const r = readiness(p);
    const order = [...r.domains].sort((a, b) => a.score - b.score);
    const map: Record<string, PlanTask> = {
      vocab: { id: 'reg-vocab', title: 'אוצר מילים', subtitle: 'מילים חדשות וחזרה', route: '/run/vocab', minutes: 5, icon: 'cards' },
      pronouns: { id: 'reg-pron', title: 'כינויי גוף', subtitle: 'מי זה מי?', route: '/run/pronouns', minutes: 4, icon: 'users' },
      tobe: { id: 'reg-tobe', title: 'To Be', subtitle: 'חיוב ושלילה', route: '/run/tobe', minutes: 5, icon: 'plus' },
      writing: { id: 'reg-write', title: 'כתיבה', subtitle: 'משפטי תיאור', route: '/run/writing', minutes: 5, icon: 'pen' },
      listening: { id: 'reg-listen', title: 'האזנה', subtitle: 'קטע האזנה', route: `/listening/${L}`, minutes: 5, icon: 'headphones' },
      reading: { id: 'reg-read', title: 'קריאה', subtitle: 'קטע קריאה', route: `/reading/${R}`, minutes: 7, icon: 'book' },
    };
    tasks = order.map((d) => map[d.id]);
  }

  // fit today's tasks into the chosen time (at least 1, max 5). Done tasks keep their place.
  const fit: PlanTask[] = [];
  let sum = 0;
  for (const t of tasks) {
    if (fit.length && sum + t.minutes > minutes + 2) continue;
    fit.push(t);
    sum += t.minutes;
    if (fit.length >= 5) break;
  }
  // if everything that fits is done, offer the next pending tasks too
  if (fit.every((t) => done.includes(t.id))) {
    const more = tasks.filter((t) => !done.includes(t.id) && !fit.includes(t)).slice(0, 2);
    fit.push(...more);
  }
  return { daysLeft, phase, title, tasks, today: fit, done };
}

export function nextTask(plan: DailyPlan): PlanTask | null {
  return plan.today.find((t) => !plan.done.includes(t.id)) ?? plan.tasks.find((t) => !plan.done.includes(t.id)) ?? null;
}

export function markTaskDone(p: UserProgress, taskId: string | null | undefined, now: number = Date.now()) {
  if (!taskId) return;
  const day = israelDate(now);
  const d = (p.daily[day] ??= { ms: 0, tasks: [], answered: 0 });
  if (!d.tasks.includes(taskId)) d.tasks.push(taskId);
}
