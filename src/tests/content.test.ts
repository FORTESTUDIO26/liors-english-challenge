import { VOCABULARY, CHAPTERS, wordsOnPage, WORD_BY_ID } from '../data/vocabulary';
import { buildPronounQuestions } from '../data/pronouns';
import { buildGrammarQuestions } from '../data/grammar';
import { WRITING_TASKS } from '../data/writing';
import { LISTENING, LISTENING_PRACTICE } from '../data/listening';
import { READING, READING_PRACTICE, passageWords } from '../data/reading';
import { CONFUSABLES, buildConfusableQuestions } from '../data/confusables';
import { EXAMS } from '../data/exams';
import { allQuestions, passageQuestion, vocabQuestion, VOCAB_MODES } from '../services/questionBank';
import { buildExam, gradeAnswer } from '../services/examEngine';
import { hasIllustration } from '../components/illustrations/Illustration';
import type { ChoiceQuestion, Question } from '../types';
import { seeded, shuffle } from '../utils/text';

describe('vocabulary list', () => {
  it('has exactly 47 required words', () => {
    expect(VOCABULARY).toHaveLength(47);
  });

  it('has 11 / 12 / 12 / 12 words on pages 20 / 26 / 34 / 42', () => {
    expect(wordsOnPage(20)).toHaveLength(11);
    expect(wordsOnPage(26)).toHaveLength(12);
    expect(wordsOnPage(34)).toHaveLength(12);
    expect(wordsOnPage(42)).toHaveLength(12);
    expect(CHAPTERS.map((c) => c.page)).toEqual([20, 26, 34, 42]);
  });

  it('has no duplicate ids or English words', () => {
    expect(new Set(VOCABULARY.map((w) => w.id)).size).toBe(47);
    expect(new Set(VOCABULARY.map((w) => w.en.toLowerCase())).size).toBe(47);
  });

  it('every word has a translation, two translated examples, distractors and a cloze', () => {
    for (const w of VOCABULARY) {
      expect(w.he.trim(), w.id).not.toBe('');
      expect(w.pos.trim(), w.id).not.toBe('');
      expect(w.examples, w.id).toHaveLength(2);
      for (const ex of w.examples) {
        expect(ex.en.trim(), w.id).not.toBe('');
        expect(ex.he.trim(), w.id).not.toBe('');
      }
      expect(w.clozes.length, w.id).toBeGreaterThan(0);
      for (const c of w.clozes) {
        expect(c.sentence, w.id).toContain('___');
        expect(c.options[0].toLowerCase(), w.id).toBe(w.en.toLowerCase());
        expect(new Set(c.options.map((o) => o.toLowerCase())).size, w.id).toBe(c.options.length);
      }
      for (const d of w.distractors) expect(WORD_BY_ID[d], `${w.id} distractor ${d}`).toBeDefined();
      if (w.picture) expect(hasIllustration(w.picture), `${w.id} picture`).toBe(true);
    }
  });

  it('example sentences use the word', () => {
    for (const w of VOCABULARY) {
      const stem = w.en.toLowerCase().slice(0, Math.max(3, w.en.length - 2));
      for (const ex of w.examples) expect(ex.en.toLowerCase(), `${w.id}: ${ex.en}`).toContain(stem);
    }
  });

  it('keeps the meanings the teacher asked for', () => {
    const he = (en: string) => {
      const w = VOCABULARY.find((x) => x.en.toLowerCase() === en)!;
      return [w.he, ...w.heAlt].join(' ');
    };
    expect(he('play')).toContain('לנגן');
    expect(he('play')).toContain('לשחק');
    expect(he('like')).toContain('כמו');
    expect(he('flat')).toContain('דירה');
    expect(he('goal')).toContain('שער');
    expect(he('subject')).toContain('מקצוע');
    expect(he('date')).toContain('תאריך');
    expect(he('her')).toContain('שלה');
    expect(he('their')).toContain('שלהם');
  });

  it('builds every required question type for every word', () => {
    for (const w of VOCABULARY) {
      for (const m of ['en-he', 'he-en', 'listen', 'cloze'] as const) expect(vocabQuestion(w, m), `${w.id} ${m}`).not.toBeNull();
      if (w.picture) expect(vocabQuestion(w, 'picture'), `${w.id} picture`).not.toBeNull();
    }
    expect(VOCAB_MODES).toContain('picture');
  });
});

function checkChoice(q: ChoiceQuestion) {
  expect(q.options.length, q.id).toBeGreaterThanOrEqual(2);
  const ids = q.options.map((o) => o.id);
  expect(new Set(ids).size, `${q.id} option ids`).toBe(ids.length);
  const labels = q.options.map((o) => `${o.label.trim().toLowerCase()}|${o.picture ?? ''}`);
  expect(new Set(labels).size, `${q.id} identical options: ${labels.join(', ')}`).toBe(labels.length);
  expect(q.correct.length, `${q.id} has a correct answer`).toBeGreaterThan(0);
  for (const c of q.correct) expect(ids, `${q.id} correct id exists`).toContain(c);
}

function checkQuestion(q: Question) {
  expect(q.id, 'id').toBeTruthy();
  expect(q.itemId, q.id).toBeTruthy();
  if (q.kind === 'choice') checkChoice(q);
  if (q.kind === 'type') expect(q.answers.length, q.id).toBeGreaterThan(0);
  if (q.kind === 'order') {
    for (const a of q.answers) expect([...a].sort(), q.id).toEqual([...q.tokens].sort());
  }
  if (q.kind === 'match') expect(q.pairs.length, q.id).toBeGreaterThanOrEqual(3);
  if (q.picture) expect(hasIllustration(q.picture), `${q.id} picture ${q.picture}`).toBe(true);
  if (q.kind === 'choice') for (const o of q.options) if (o.picture) expect(hasIllustration(o.picture), `${q.id} option picture ${o.picture}`).toBe(true);
}

describe('question bank', () => {
  const bank = allQuestions();

  it('has unique question ids', () => {
    const ids = bank.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('every question is valid, with exactly the listed correct answers and no identical options', () => {
    bank.forEach(checkQuestion);
  });

  it('single-choice vocabulary questions never have two correct answers in Hebrew', () => {
    for (const q of bank) {
      if (q.kind !== 'choice' || q.skill !== 'vocab' || q.mode !== 'en-he') continue;
      expect(q.correct, q.id).toHaveLength(1);
      const hebrew = q.options.map((o) => o.label);
      expect(new Set(hebrew).size, q.id).toBe(hebrew.length);
    }
  });

  it('has at least 60 pronoun questions', () => {
    expect(buildPronounQuestions().length).toBeGreaterThanOrEqual(60);
  });

  it('has at least 80 To Be questions (30 affirmative, 30 negative, 20 combined)', () => {
    const qs = buildGrammarQuestions();
    expect(qs.length).toBeGreaterThanOrEqual(80);
    const aff = qs.filter((q) => q.id.startsWith('be-aff'));
    const neg = qs.filter((q) => q.id.startsWith('be-neg'));
    const combined = qs.filter((q) => !q.id.startsWith('be-aff') && !q.id.startsWith('be-neg'));
    expect(aff.length).toBeGreaterThanOrEqual(30);
    expect(neg.length).toBeGreaterThanOrEqual(30);
    expect(combined.length).toBeGreaterThanOrEqual(20);
  });

  it('has at least 40 writing tasks, each with a model that matches its own rules', () => {
    expect(WRITING_TASKS.length).toBeGreaterThanOrEqual(40);
    for (const t of WRITING_TASKS) {
      const m = t.model.toLowerCase();
      expect(m, t.id).toContain(` ${t.verb} `);
      expect(m.includes(' not '), t.id).toBe(t.negative);
      expect(t.adjectives.some((a) => m.includes(a)), t.id).toBe(true);
      expect(t.model.endsWith('.'), t.id).toBe(true);
    }
  });

  it('shuffling options never changes which answer is correct', () => {
    const rnd = seeded(42);
    for (const q of bank) {
      if (q.kind !== 'choice') continue;
      const shuffled = { ...q, options: shuffle(q.options, rnd) };
      expect(gradeAnswer(shuffled, q.correct)).toBe(1);
      const wrong = q.options.find((o) => !q.correct.includes(o.id));
      if (wrong) expect(gradeAnswer(shuffled, [wrong.id])).toBe(0);
    }
  });

  it('confusable sets explain helper words', () => {
    expect(CONFUSABLES.map((c) => c.id)).toEqual(expect.arrayContaining(['teach-study', 'her-their', 'throw-kick', 'subject-student', 'forty-fourteen', 'flour-flower', 'play', 'like']));
    for (const q of buildConfusableQuestions()) checkQuestion(q);
  });
});

describe('listening and reading passages', () => {
  it('has at least 8 listening and 10 reading practice passages', () => {
    expect(LISTENING_PRACTICE.length).toBeGreaterThanOrEqual(8);
    expect(READING_PRACTICE.length).toBeGreaterThanOrEqual(10);
  });

  it('listening passages have 5–7 questions and suitable length', () => {
    for (const p of LISTENING_PRACTICE) {
      expect(p.questions.length, p.id).toBeGreaterThanOrEqual(5);
      expect(p.questions.length, p.id).toBeLessThanOrEqual(7);
      const n = passageWords(p);
      expect(n, `${p.id} words`).toBeGreaterThanOrEqual(35);
      expect(n, `${p.id} words`).toBeLessThanOrEqual(85);
    }
  });

  it('reading passages have at least 5 questions and match their level length', () => {
    const range = { 1: [40, 60], 2: [60, 90], 3: [90, 120] } as const;
    const levels = new Set<number>();
    for (const p of READING_PRACTICE) {
      levels.add(p.level);
      expect(p.questions.length, p.id).toBeGreaterThanOrEqual(5);
      const n = passageWords(p);
      const [lo, hi] = range[p.level];
      expect(n, `${p.id} (${n} words, level ${p.level})`).toBeGreaterThanOrEqual(lo);
      expect(n, `${p.id} (${n} words, level ${p.level})`).toBeLessThanOrEqual(hi);
    }
    expect([...levels].sort()).toEqual([1, 2, 3]);
  });

  it('every answer has evidence in the text', () => {
    for (const p of [...LISTENING, ...READING]) {
      const text = (i: number) => p.lines[i].text.toLowerCase();
      for (const pq of p.questions) {
        const where = `${p.id}/${pq.id}`;
        expect(pq.evidence.length, where).toBeGreaterThan(0);
        for (const i of pq.evidence) expect(p.lines[i], `${where} evidence ${i}`).toBeDefined();
        expect(pq.explainHe.trim(), where).not.toBe('');
        const q = passageQuestion(p, pq);
        checkQuestion(q);
        const ev = pq.evidence.map(text).join(' ');
        if (pq.type === 'open') {
          const key = (pq.accept ?? [])[0].toLowerCase().replace(/[.!?]$/, '');
          expect(ev, `${where} open answer "${key}" in evidence`).toContain(key.split(' ').slice(-1)[0]);
        }
        if (pq.type === 'order') {
          expect(pq.events?.length, where).toBeGreaterThanOrEqual(3);
        }
      }
    }
  });
});

describe('mock exams', () => {
  it('each full exam is worth exactly 100 points with the planned split', () => {
    for (const e of EXAMS) {
      const ex = buildExam(e.id);
      expect(ex.total, e.id).toBe(100);
      const by = (s: string) => ex.questions.filter((q) => q.section === s).reduce((a, q) => a + q.points, 0);
      expect(by('listening')).toBe(20);
      expect(by('vocab')).toBe(25);
      expect(by('pronouns')).toBe(10);
      expect(by('tobe')).toBe(15);
      expect(by('reading')).toBe(20);
      expect(by('writing')).toBe(10);
      ex.questions.forEach((q) => checkQuestion(q.q));
    }
  });

  it('the three exams use different questions', () => {
    const sets = EXAMS.map((e) => new Set(buildExam(e.id).questions.map((q) => q.q.id)));
    for (let a = 0; a < sets.length; a++)
      for (let b = a + 1; b < sets.length; b++) {
        const overlap = [...sets[a]].filter((id) => sets[b].has(id));
        expect(overlap, `exam ${a} vs ${b}`).toEqual([]);
      }
  });

  it('the short exam has 10 questions worth 100', () => {
    const ex = buildExam('quick');
    expect(ex.questions).toHaveLength(10);
    expect(ex.total).toBe(100);
  });
});
