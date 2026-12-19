import type { ItemProgress, MasteryStatus, Question, UserProgress } from '../types';
import { shuffle } from '../utils/text';

/**
 * Adaptive learning engine.
 *
 * Rules (see README):
 *  - a flash-card view never counts as success
 *  - an answer after a hint is not an independent success
 *  - mastery needs ≥3 independent successes in ≥2 different study sessions
 *    (vocabulary: in ≥2 different task types) and the last answer correct
 *  - a mistake puts the item back into the review queue (due now) and the
 *    round re-asks it after 3–5 other questions, in a different wording
 */

export const SESSION_GAP_MS = 20 * 60 * 1000; // a new study session after 20 min of inactivity
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

export function emptyItem(id: string): ItemProgress {
  return {
    id,
    attempts: 0,
    successes: 0,
    errors: 0,
    firstTrySuccesses: 0,
    independentSuccesses: 0,
    hintsUsed: 0,
    lastAt: 0,
    lastCorrect: false,
    streak: 0,
    sessions: [],
    indepSessions: [],
    modes: [],
    recent: [],
    dueAt: 0,
    wrongAnswers: [],
  };
}

/** returns the current study-session id, starting a new one after a gap */
export function touchSession(p: UserProgress, now: number): string {
  if (!p.session.id || now - p.session.lastActive > SESSION_GAP_MS) {
    p.session = { id: `s${now.toString(36)}`, lastActive: now };
  } else {
    p.session.lastActive = now;
  }
  return p.session.id;
}

export interface AnswerEvent {
  itemId: string;
  correct: boolean;
  /** was this the first try on this question in the round */
  firstTry: boolean;
  /** a hint / help was used before answering */
  hinted: boolean;
  mode: string;
  questionId: string;
  /** label of the wrong answer, for the mistakes screen */
  answerLabel?: string;
  /** counts toward stats? (exam answers are recorded as well) */
  now: number;
}

function pushCap<T>(arr: T[], v: T, cap: number) {
  arr.push(v);
  while (arr.length > cap) arr.shift();
}

/** interval until the next review after a success */
function nextInterval(streak: number): number {
  if (streak <= 1) return 10 * MINUTE;
  if (streak === 2) return 8 * HOUR;
  if (streak === 3) return 1 * DAY;
  return 2 * DAY;
}

const dayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit' });

/** count answers per Israeli calendar day (for the parents' activity chart) */
function countDaily(p: UserProgress, now: number, n = 1) {
  const day = dayFmt.format(now);
  const d = (p.daily[day] ??= { ms: 0, tasks: [], answered: 0 });
  d.answered += n;
}

export function recordAnswer(p: UserProgress, ev: AnswerEvent): ItemProgress {
  const sessionId = touchSession(p, ev.now);
  countDaily(p, ev.now);
  const it = p.items[ev.itemId] ?? emptyItem(ev.itemId);
  const independent = ev.correct && !ev.hinted;
  const wasWeak = it.errors > 0 && !it.lastCorrect;

  it.attempts += 1;
  it.lastAt = ev.now;
  if (!it.sessions.includes(sessionId)) pushCap(it.sessions, sessionId, 12);
  if (ev.hinted) it.hintsUsed += 1;

  if (ev.correct) {
    it.successes += 1;
    if (ev.firstTry) it.firstTrySuccesses += 1;
    if (independent) {
      it.independentSuccesses += 1;
      if (!it.indepSessions.includes(sessionId)) pushCap(it.indepSessions, sessionId, 12);
      if (!it.modes.includes(ev.mode)) it.modes.push(ev.mode);
      it.streak += 1;
      if (wasWeak) it.fixed = (it.fixed ?? 0) + 1;
    }
    it.lastCorrect = true;
    it.dueAt = ev.now + nextInterval(it.streak);
  } else {
    it.errors += 1;
    it.streak = 0;
    it.lastCorrect = false;
    it.dueAt = ev.now; // back to the review queue
    if (ev.answerLabel) pushCap(it.wrongAnswers, ev.answerLabel, 5);
    it.lastQuestionId = ev.questionId;
  }
  pushCap(it.recent, independent, 8);

  p.items[ev.itemId] = it;
  p.totalAnswered += 1;
  if (ev.correct) p.totalCorrect += 1;
  return it;
}

/** passage (listening / reading) result: score = first-try accuracy 0..1 */
export function recordPassage(p: UserProgress, itemId: string, score: number, hinted: boolean, now: number, questions = 1): ItemProgress {
  const sessionId = touchSession(p, now);
  countDaily(p, now, questions);
  const it = p.items[itemId] ?? emptyItem(itemId);
  const success = score >= 0.8;
  it.attempts += 1;
  it.lastAt = now;
  if (!it.sessions.includes(sessionId)) pushCap(it.sessions, sessionId, 12);
  it.lastScore = score;
  it.bestScore = Math.max(it.bestScore ?? 0, score);
  if (hinted) it.hintsUsed += 1;
  if (success) {
    it.successes += 1;
    if (!hinted) {
      it.independentSuccesses += 1;
      if (!it.indepSessions.includes(sessionId)) pushCap(it.indepSessions, sessionId, 12);
    }
    it.streak += 1;
    it.lastCorrect = true;
    it.dueAt = now + nextInterval(it.streak);
  } else {
    it.errors += 1;
    it.streak = 0;
    it.lastCorrect = false;
    it.dueAt = now;
  }
  pushCap(it.recent, success && !hinted, 8);
  p.items[itemId] = it;
  return it;
}

export function isVocabItem(id: string) {
  return id.startsWith('vocab:');
}

export function isPassageItem(id: string) {
  return id.startsWith('listen:') || id.startsWith('read:');
}

export function status(it: ItemProgress | undefined): MasteryStatus {
  if (!it || it.attempts === 0) return 'new';
  if (isMastered(it)) return 'mastered';
  const recentErrors = it.recent.slice(-3).filter((r) => !r).length;
  if (!it.lastCorrect || (it.errors > 0 && recentErrors >= 2)) return 'weak';
  return 'learning';
}

export function isMastered(it: ItemProgress): boolean {
  if (isPassageItem(it.id)) {
    return it.independentSuccesses >= 1 && (it.lastScore ?? 0) >= 0.8 && it.sessions.length >= 1 && (it.bestScore ?? 0) >= 0.8;
  }
  if (it.independentSuccesses < 3) return false;
  if (it.indepSessions.length < 2) return false;
  if (!it.lastCorrect) return false;
  if (isVocabItem(it.id) && it.modes.length < 2) return false;
  return true;
}

/** 0..1 learning score of an item – used by readiness */
export function itemScore(it: ItemProgress | undefined): number {
  if (!it || it.attempts === 0) return 0;
  if (isPassageItem(it.id)) {
    const s = 0.6 * (it.lastScore ?? 0) + 0.4 * (it.bestScore ?? 0);
    return s * (it.hintsUsed > 0 && it.independentSuccesses === 0 ? 0.7 : 1);
  }
  const indep = Math.min(it.independentSuccesses, 3) / 3;
  const sess = it.indepSessions.length >= 2 ? 1 : it.indepSessions.length === 1 ? 0.5 : 0;
  const window = it.recent.slice(-5);
  const recent = window.length ? window.filter(Boolean).length / window.length : 0;
  const hintDep = it.attempts ? Math.min(1, it.hintsUsed / it.attempts) : 0;
  let s = (0.45 * indep + 0.2 * sess + 0.35 * recent) * (1 - 0.3 * hintDep);
  if (!it.lastCorrect) s = Math.min(s, 0.5);
  if (isVocabItem(it.id) && it.modes.length < 2) s = Math.min(s, 0.75);
  return Math.max(0, Math.min(1, s));
}

/* ------------------------------ round building ------------------------------ */

export interface RoundOptions {
  size: number;
  now: number;
  rnd?: () => number;
  /** recently asked question ids to avoid */
  avoid?: string[];
}

/**
 * Build a practice round from a pool of questions.
 * Mix: 50% weak, 30% new, 20% review – rebalanced when a group is empty.
 * One question per item; the question type rotates to build flexible knowledge.
 */
export function buildRound(p: UserProgress, pool: Question[], opts: RoundOptions): Question[] {
  const rnd = opts.rnd ?? Math.random;
  const byItem = new Map<string, Question[]>();
  for (const q of pool) {
    const list = byItem.get(q.itemId) ?? [];
    list.push(q);
    byItem.set(q.itemId, list);
  }
  const items = [...byItem.keys()];
  const weak: string[] = [];
  const fresh: string[] = [];
  const review: string[] = [];
  for (const id of items) {
    const it = p.items[id];
    const st = status(it);
    if (st === 'new') fresh.push(id);
    else if (st === 'weak') weak.push(id);
    else review.push(id);
  }
  // weak: most errors first; review: most overdue first, then lowest score
  const sortWeak = shuffle(weak, rnd).sort((a, b) => (p.items[b]?.errors ?? 0) - (p.items[a]?.errors ?? 0));
  const sortReview = shuffle(review, rnd).sort((a, b) => {
    const da = (p.items[a]?.dueAt ?? 0) <= opts.now ? 0 : 1;
    const db = (p.items[b]?.dueAt ?? 0) <= opts.now ? 0 : 1;
    if (da !== db) return da - db;
    return itemScore(p.items[a]) - itemScore(p.items[b]);
  });
  const sortFresh = shuffle(fresh, rnd);

  const size = Math.min(opts.size, items.length);
  const quota = { weak: Math.round(size * 0.5), fresh: Math.round(size * 0.3), review: 0 };
  quota.review = size - quota.weak - quota.fresh;

  const groups: [string[], number][] = [
    [sortWeak, quota.weak],
    [sortFresh, quota.fresh],
    [sortReview, quota.review],
  ];
  const chosen: string[] = [];
  let leftover = 0;
  for (const [list, q] of groups) {
    const take = list.slice(0, q);
    chosen.push(...take);
    leftover += q - take.length;
  }
  // dynamic rebalancing: fill from whatever is left (weak → fresh → review)
  if (leftover > 0) {
    const rest = [...sortWeak, ...sortFresh, ...sortReview].filter((id) => !chosen.includes(id));
    chosen.push(...rest.slice(0, leftover));
  }

  const avoid = new Set(opts.avoid ?? []);
  const round = chosen.map((id) => pickQuestion(p, byItem.get(id)!, avoid, rnd));
  return shuffle(round, rnd);
}

/** choose a question for an item: prefer a task type not yet mastered and not the last one asked */
export function pickQuestion(p: UserProgress, qs: Question[], avoid: Set<string>, rnd: () => number): Question {
  const it = p.items[qs[0].itemId];
  const notAvoided = qs.filter((q) => !avoid.has(q.id) && q.id !== it?.lastQuestionId);
  const candidates = notAvoided.length ? notAvoided : qs;
  const newModes = candidates.filter((q) => !it?.modes.includes(q.mode));
  const list = newModes.length && rnd() < 0.7 ? newModes : candidates;
  return list[Math.floor(rnd() * list.length)];
}

/**
 * After a mistake: find a different question for the same item (different
 * wording / task type if possible).
 */
export function findVariant(pool: Question[], q: Question, used: Set<string>): Question | null {
  const same = pool.filter((x) => x.itemId === q.itemId && x.id !== q.id && !used.has(x.id));
  if (!same.length) return null;
  const otherMode = same.filter((x) => x.mode !== q.mode);
  return (otherMode.length ? otherMode : same)[0];
}

/** position to re-insert an item after a mistake (3–5 questions later when possible) */
export function requeuePosition(currentIndex: number, queueLength: number, rnd: () => number = Math.random): number {
  const gap = 3 + Math.floor(rnd() * 3); // 3..5
  return Math.min(currentIndex + 1 + gap, queueLength);
}

/* ------------------------------ summaries ------------------------------ */

export function countByStatus(p: UserProgress, ids: string[]) {
  const c = { new: 0, weak: 0, learning: 0, mastered: 0 } as Record<MasteryStatus, number>;
  for (const id of ids) c[status(p.items[id])] += 1;
  return c;
}

/** items that need strengthening, most important first */
export function weakItems(p: UserProgress, prefix?: string): ItemProgress[] {
  return Object.values(p.items)
    .filter((it) => (!prefix || it.id.startsWith(prefix)) && status(it) === 'weak')
    .sort((a, b) => b.errors - a.errors || b.lastAt - a.lastAt);
}

/** items with at least one mistake that are not yet mastered */
export function troubleItems(p: UserProgress, prefix?: string): ItemProgress[] {
  return Object.values(p.items)
    .filter((it) => (!prefix || it.id.startsWith(prefix)) && it.errors > 0 && !isMastered(it))
    .sort((a, b) => Number(a.lastCorrect) - Number(b.lastCorrect) || b.errors - a.errors);
}
