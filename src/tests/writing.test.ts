import { checkSentence } from '../services/writingChecker';
import { WRITING_TASKS } from '../data/writing';
import { normalizeEn } from '../utils/text';
import type { WritingTask } from '../types';

const task = (model: string): WritingTask => {
  const t = WRITING_TASKS.find((x) => x.model === model);
  if (!t) throw new Error(`no task ${model}`);
  return t;
};
const SHE_HAPPY = task('She is happy.');
const SHE_NOT_HAPPY = task('She is not happy.');
const I_TIRED = task('I am tired.');
const THEY_HUNGRY = task('They are hungry.');
const lines = (r: ReturnType<typeof checkSentence>) => r.feedback.join(' ');

describe('writing checker', () => {
  it('accepts a correct sentence as perfect with full points', () => {
    const r = checkSentence('She is happy.', SHE_HAPPY);
    expect(r.ok).toBe(true);
    expect(r.perfect).toBe(true);
    expect(r.points.total).toBe(5);
  });

  it('"She is hapy." – structure is right, spelling note about the double p', () => {
    const r = checkSentence('She is hapy.', SHE_HAPPY);
    expect(r.ok).toBe(true);
    expect(r.perfect).toBe(false);
    expect(r.issues).toContain('adj_spelling');
    expect(lines(r)).toMatch(/She/);
    expect(lines(r)).toMatch(/happy/);
    expect(r.points.total).toBeGreaterThan(4);
  });

  it('"She are happy" – verb agreement', () => {
    const r = checkSentence('She are happy.', SHE_HAPPY);
    expect(r.ok).toBe(false);
    expect(r.issues).toContain('verb_agreement');
    expect(lines(r)).toMatch(/is/);
    expect(r.points.verb).toBe(0);
    expect(r.points.pronoun).toBe(1);
  });

  it('"She happy" – missing verb', () => {
    const r = checkSentence('She happy.', SHE_HAPPY);
    expect(r.ok).toBe(false);
    expect(r.issues).toContain('verb_missing');
  });

  it('"she is happy" – gentle reminder about capital letter and period', () => {
    const r = checkSentence('she is happy', SHE_HAPPY);
    expect(r.ok).toBe(true);
    expect(r.issues).toEqual(expect.arrayContaining(['capital', 'period']));
    expect(r.points.total).toBeGreaterThanOrEqual(4.5);
  });

  it('never accepts a different real word as a typo', () => {
    const r = checkSentence('She is sad.', SHE_HAPPY);
    expect(r.ok).toBe(false);
    expect(r.issues).toContain('adj_wrong');
    const r2 = checkSentence('I am tall.', I_TIRED);
    expect(r2.ok).toBe(false);
  });

  it('accepts contractions and curly apostrophes in negatives', () => {
    for (const s of ["She isn't happy.", 'She isn’t happy.', 'She is not happy.', "She's not happy."]) {
      const r = checkSentence(s, SHE_NOT_HAPPY);
      expect(r.ok, s).toBe(true);
    }
  });

  it("detects amn't", () => {
    const t = WRITING_TASKS.find((x) => x.negative && x.verb === 'am')!;
    const r = checkSentence(`I amn't ${t.adjectives[0]}.`, t);
    expect(r.issues).toContain('amnt');
  });

  it('detects a missing "not" in a negative task', () => {
    const r = checkSentence('She is happy.', SHE_NOT_HAPPY);
    expect(r.ok).toBe(false);
    expect(r.issues).toContain('neg_missing');
  });

  it('normalises extra spaces', () => {
    expect(checkSentence('  They   are  hungry .', THEY_HUNGRY).ok).toBe(true);
    expect(normalizeEn('  She   ISN’T ')).toBe("she isn't");
  });

  it('gives partial credit without double penalties', () => {
    const r = checkSentence('They is hungry.', THEY_HUNGRY);
    expect(r.points.pronoun).toBe(1);
    expect(r.points.verb).toBe(0);
    expect(r.points.adjective).toBe(1);
    expect(r.points.total).toBeGreaterThan(2);
    expect(r.points.total).toBeLessThan(5);
  });

  it('every model sentence passes its own task', () => {
    for (const t of WRITING_TASKS) {
      const r = checkSentence(t.model, t);
      expect(r.perfect, `${t.id}: ${t.model} → ${r.issues.join(',')}`).toBe(true);
    }
  });

  it('empty input asks for a sentence', () => {
    const r = checkSentence('   ', SHE_HAPPY);
    expect(r.ok).toBe(false);
    expect(r.issues).toContain('empty');
  });
});
