import { emptyProgress, migrateProgress, migrateIndex, SCHEMA_VERSION, exportData, parseImport, defaultSettings } from '../services/storage';
import { buildRound, isMastered, recordAnswer, recordPassage, requeuePosition, status } from '../services/learningEngine';
import { readiness } from '../services/readiness';
import { daysUntilExam, israelDate, buildPlan } from '../services/dailyPlan';
import { buildExam, newAttempt, scoreExam } from '../services/examEngine';
import { allQuestions, vocabPool } from '../services/questionBank';
import { updateAchievements, xpFor } from '../services/achievements';
import { seeded } from '../utils/text';
import type { Profile, UserProgress } from '../types';

const HOUR = 3600_000;
const t0 = Date.UTC(2026, 11, 19, 8, 0, 0);

function answer(p: UserProgress, itemId: string, correct: boolean, now: number, opts: { hinted?: boolean; mode?: string } = {}) {
  return recordAnswer(p, { itemId, correct, firstTry: true, hinted: !!opts.hinted, mode: opts.mode ?? 'en-he', questionId: `${itemId}-${opts.mode}`, now });
}

describe('mastery rules', () => {
  it('needs 3 independent successes over 2 sessions and 2 task types for a word', () => {
    const p = emptyProgress();
    answer(p, 'vocab:far', true, t0, { mode: 'en-he' });
    answer(p, 'vocab:far', true, t0 + 60_000, { mode: 'en-he' });
    answer(p, 'vocab:far', true, t0 + 120_000, { mode: 'en-he' });
    expect(isMastered(p.items['vocab:far'])).toBe(false); // one session, one task type
    answer(p, 'vocab:far', true, t0 + 2 * HOUR, { mode: 'cloze' });
    expect(isMastered(p.items['vocab:far'])).toBe(true);
    expect(status(p.items['vocab:far'])).toBe('mastered');
  });

  it('a success with a hint is not an independent success', () => {
    const p = emptyProgress();
    for (let i = 0; i < 4; i++) answer(p, 'vocab:far', true, t0 + i * 2 * HOUR, { hinted: true, mode: i % 2 ? 'cloze' : 'en-he' });
    expect(p.items['vocab:far'].independentSuccesses).toBe(0);
    expect(isMastered(p.items['vocab:far'])).toBe(false);
  });

  it('a mistake makes the item weak and due now', () => {
    const p = emptyProgress();
    answer(p, 'pron:They', false, t0);
    expect(status(p.items['pron:They'])).toBe('weak');
    expect(p.items['pron:They'].dueAt).toBeLessThanOrEqual(t0);
  });

  it('a mistake is re-asked after 3–5 questions', () => {
    for (let s = 1; s < 30; s++) {
      const pos = requeuePosition(2, 20, seeded(s));
      const between = pos - 2 - 1;
      expect(between).toBeGreaterThanOrEqual(3);
      expect(between).toBeLessThanOrEqual(5);
    }
  });

  it('passages count as success from 80%', () => {
    const p = emptyProgress();
    recordPassage(p, 'read:r1', 0.6, false, t0);
    expect(p.items['read:r1'].lastCorrect).toBe(false);
    recordPassage(p, 'read:r1', 0.83, false, t0 + HOUR);
    expect(p.items['read:r1'].lastCorrect).toBe(true);
    expect(p.items['read:r1'].bestScore).toBeCloseTo(0.83);
  });
});

describe('rounds', () => {
  it('builds rounds of the requested size from a mix of weak, new and review items', () => {
    const p = emptyProgress();
    const pool = vocabPool([20]);
    ['vocab:far', 'vocab:goal', 'vocab:hobby'].forEach((id) => answer(p, id, false, t0));
    const round = buildRound(p, pool, { size: 8, now: t0 + 1000, rnd: seeded(3) });
    expect(round).toHaveLength(8);
    const weakIn = round.filter((q) => ['vocab:far', 'vocab:goal', 'vocab:hobby'].includes(q.itemId)).length;
    expect(weakIn).toBeGreaterThanOrEqual(3);
    expect(new Set(round.map((q) => q.id)).size).toBe(8);
  });

  it('rebalances when there are no weak items', () => {
    const round = buildRound(emptyProgress(), vocabPool(), { size: 10, now: t0, rnd: seeded(1) });
    expect(round).toHaveLength(10);
  });
});

describe('readiness', () => {
  it('a few correct answers never show high readiness', () => {
    const p = emptyProgress();
    for (let i = 0; i < 5; i++) answer(p, 'vocab:far', true, t0 + i * 2 * HOUR, { mode: i % 2 ? 'cloze' : 'en-he' });
    const r = readiness(p);
    expect(r.enoughData).toBe(false);
    expect(r.readiness).toBeLessThan(5);
    expect(r.accuracy).toBe(100);
    expect(r.coverage).toBeLessThan(5);
  });

  it('enrichment and spelling do not count', () => {
    const p = emptyProgress();
    for (let i = 0; i < 40; i++) answer(p, `spell:far`, true, t0 + i * HOUR);
    expect(readiness(p).answered).toBe(0);
  });
});

describe('dates (Israel time)', () => {
  it('counts days until the exam in Asia/Jerusalem', () => {
    // 19 Dec 2026, 23:30 Israel time = 21:30 UTC
    expect(daysUntilExam('2026-12-22', Date.UTC(2026, 11, 19, 21, 30))).toBe(3);
    // 20 Dec 2026, 00:30 Israel time = 22:30 UTC on the 19th
    expect(israelDate(Date.UTC(2026, 11, 19, 22, 30))).toBe('2026-12-20');
    expect(daysUntilExam('2026-12-22', Date.UTC(2026, 11, 19, 22, 30))).toBe(2);
    expect(daysUntilExam('2026-12-22', Date.UTC(2026, 11, 22, 8))).toBe(0);
    expect(daysUntilExam('2026-12-22', Date.UTC(2026, 11, 23, 8))).toBeLessThan(0);
  });

  it('builds the 3-day plan and a free-practice plan after the exam', () => {
    const p = emptyProgress();
    const d1 = buildPlan(p, '2026-12-22', 15, Date.UTC(2026, 11, 19, 8));
    expect(d1.phase).toBe('day-1');
    expect(d1.tasks.map((t) => t.route).join(' ')).toMatch(/diagnostic/);
    expect(buildPlan(p, '2026-12-22', 15, Date.UTC(2026, 11, 21, 8)).phase).toBe('last-day');
    expect(buildPlan(p, '2026-12-22', 15, Date.UTC(2026, 11, 22, 5)).phase).toBe('exam-day');
    expect(buildPlan(p, '2026-12-22', 15, Date.UTC(2026, 11, 25, 8)).phase).toBe('after');
  });
});

describe('exams', () => {
  it('scores a perfect exam as 100 and an empty one as 0', () => {
    const ex = buildExam('A');
    const a = newAttempt('A', t0);
    expect(scoreExam(ex, a).score).toBe(0);
    for (const q of ex.questions) {
      if (q.q.kind === 'choice') a.answers[q.key] = q.q.correct;
      if (q.q.kind === 'type') a.answers[q.key] = q.q.answers[0];
      if (q.q.kind === 'order') a.answers[q.key] = q.q.answers[0];
      if (q.q.kind === 'write') a.answers[q.key] = q.q.task.model;
    }
    expect(scoreExam(ex, a).score).toBe(100);
  });

  it('gives partial credit for writing', () => {
    const ex = buildExam('A');
    const a = newAttempt('A', t0);
    const w = ex.questions.find((q) => q.section === 'writing')!;
    if (w.q.kind !== 'write') throw new Error();
    a.answers[w.key] = w.q.task.model.replace(/ (am|is|are) /, ' be ');
    const got = scoreExam(ex, a).sections.writing.got;
    expect(got).toBeGreaterThan(0);
    expect(got).toBeLessThan(5);
  });

  it('a paused exam keeps its answers (resume)', () => {
    const p = emptyProgress();
    p.exams.B = newAttempt('B', t0);
    p.exams.B.answers['V-0'] = ['x'];
    p.exams.B.current = 12;
    const restored = migrateProgress(JSON.parse(JSON.stringify(p)));
    expect(restored.exams.B.current).toBe(12);
    expect(restored.exams.B.answers['V-0']).toEqual(['x']);
    expect(restored.exams.B.submitted).toBe(false);
  });
});

describe('storage', () => {
  it('migrating old data keeps progress', () => {
    const old = { version: 1, items: { 'vocab:far': { id: 'vocab:far', attempts: 3, successes: 2 } }, xp: 120 };
    const p = migrateProgress(old);
    expect(p.version).toBe(SCHEMA_VERSION);
    expect(p.xp).toBe(120);
    expect(p.items['vocab:far'].attempts).toBe(3);
    expect(p.items['vocab:far'].recent).toEqual([]);
  });

  it('corrupted data falls back to a clean profile', () => {
    expect(migrateProgress('garbage').items).toEqual({});
    expect(migrateIndex(null).profiles).toEqual([]);
  });

  it('keeps profiles separate in localStorage', () => {
    localStorage.clear();
    // dynamic import keeps module state fresh for this test
    return import('../services/storage').then(({ saveProgress, loadProgress }) => {
      const a = emptyProgress();
      a.xp = 50;
      saveProgress('a', a);
      saveProgress('b', emptyProgress());
      expect(loadProgress('a').xp).toBe(50);
      expect(loadProgress('b').xp).toBe(0);
    });
  });

  it('export / import round-trips and rejects foreign files', () => {
    const profile: Profile = { id: 'x1', name: 'Test', gender: 'f', theme: 'gym', createdAt: t0, settings: defaultSettings() };
    const p = emptyProgress();
    p.xp = 77;
    const res = parseImport(exportData(profile, p));
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.data.progress.xp).toBe(77);
    expect(parseImport('{"app":"other"}').ok).toBe(false);
    expect(parseImport('not json').ok).toBe(false);
  });
});

describe('rewards', () => {
  it('XP never goes down and rewards effort', () => {
    expect(xpFor(false, false)).toBeGreaterThan(0);
    expect(xpFor(true, false)).toBeGreaterThan(xpFor(true, true));
  });

  it('unlocks achievements once', () => {
    const p = emptyProgress();
    answer(p, 'vocab:far', true, t0);
    p.totalAnswered = 1;
    expect(updateAchievements(p, t0)).toContain('first-steps');
    expect(updateAchievements(p, t0 + 1)).not.toContain('first-steps');
  });

  it('the whole bank is large enough to avoid repeating filler', () => {
    expect(allQuestions().length).toBeGreaterThan(400);
  });
});
