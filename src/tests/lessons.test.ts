import { ALL_LESSONS, LESSON_BY_ID, LESSONS_FOR_TOPIC, TOPIC_LESSONS, lessonForQuestion } from '../features/lessons/registry';
import { VOCAB_LESSONS } from '../features/lessons/content/vocab';
import { LESSON_ART_KEYS } from '../features/lessons/LessonArt';
import type { Block, Lesson, QuizBlock } from '../features/lessons/model';
import { VOCABULARY } from '../data/vocabulary';
import { ADJECTIVES } from '../data/adjectives';
import { hasIllustration } from '../components/illustrations/Illustration';
import { allQuestions } from '../services/questionBank';
import { g } from '../utils/text';

/** every block of a lesson, including "more examples" and the extra illustration of a quiz */
function blocksOf(lesson: Lesson): Block[] {
  const out: Block[] = [];
  const add = (b: Block) => {
    out.push(b);
    if (b.t === 'quiz' && b.extra) add(b.extra);
  };
  for (const s of lesson.screens) {
    s.blocks.forEach(add);
    (s.more ?? []).flat().forEach(add);
  }
  return out;
}

function quizzes(lesson: Lesson): QuizBlock[] {
  return blocksOf(lesson).filter((b): b is QuizBlock => b.t === 'quiz');
}

/** every Hebrew/English string in a block (for gender-token checks) */
function strings(v: unknown): string[] {
  if (typeof v === 'string') return [v];
  if (Array.isArray(v)) return v.flatMap(strings);
  if (v && typeof v === 'object') return Object.values(v).flatMap(strings);
  return [];
}

/* ---------- tiny grammar oracle, independent of the lesson content ---------- */

const FEMALE = ['she', 'mom', 'sister', 'girl', 'maya', 'dana', 'emma', 'noa', 'my mom', 'the girl'];
const MALE = ['he', 'dad', 'brother', 'boy', 'dan', 'tom', 'my dad', 'my brother'];

function pronounFor(subject: string): string {
  const s = subject.toLowerCase().trim();
  if (s === 'i') return 'I';
  if (/\b(and i|i and)\b/.test(s) || s === 'we') return 'We';
  if (/^you\b/.test(s) || /\band you\b/.test(s)) return 'You';
  if (s === 'they' || / and /.test(s) || /s$/.test(s.split(' ').pop()!)) return 'They';
  const last = s.replace(/^(the|my|your) /, '');
  if (FEMALE.includes(s) || FEMALE.includes(last)) return 'She';
  if (MALE.includes(s) || MALE.includes(last)) return 'He';
  return 'It';
}

function beFor(subject: string): 'am' | 'is' | 'are' {
  const p = pronounFor(subject);
  return p === 'I' ? 'am' : p === 'He' || p === 'She' || p === 'It' ? 'is' : 'are';
}

describe('lessons: structure', () => {
  it('has a lesson for every topic and 8 vocabulary groups', () => {
    expect(Object.keys(LESSONS_FOR_TOPIC).sort()).toEqual(['/grammar', '/listening', '/pronouns', '/reading', '/vocab', '/writing']);
    expect(TOPIC_LESSONS.map((l) => l.id)).toEqual(['pronouns', 'tobe', 'negative', 'adjectives', 'sentences', 'reading', 'listening']);
    expect(VOCAB_LESSONS).toHaveLength(8);
    expect(new Set(ALL_LESSONS.map((l) => l.id)).size).toBe(ALL_LESSONS.length);
  });

  it.each(ALL_LESSONS.map((l) => [l.id, l] as const))('%s goes through all 7 stages in order', (_id, lesson) => {
    const stages = lesson.screens.map((s) => s.stage);
    expect(stages[0]).toBe(1);
    expect(stages[stages.length - 1]).toBe(7);
    for (let i = 1; i < stages.length; i++) expect(stages[i]).toBeGreaterThanOrEqual(stages[i - 1]);
    expect(new Set(stages).size).toBe(7);
  });

  it.each(ALL_LESSONS.map((l) => [l.id, l] as const))('%s: the independent stage has 2–4 questions and the summary links to practice', (_id, lesson) => {
    const solo = lesson.screens.filter((s) => s.stage === 6).flatMap((s) => s.blocks.filter((b) => b.t === 'quiz' || b.t === 'listen'));
    expect(solo.length).toBeGreaterThanOrEqual(2);
    expect(solo.length).toBeLessThanOrEqual(4);
    expect(lesson.practice).toMatch(/^\/(run\/|reading|listening)/);
    expect(lesson.screens.filter((s) => s.stage === 7)).toHaveLength(1);
  });

  it('keeps every screen short (one idea)', () => {
    for (const l of ALL_LESSONS) for (const s of l.screens) expect(s.blocks.length, `${l.id}: ${s.title}`).toBeLessThanOrEqual(5);
  });
});

describe('lessons: questions have one right answer', () => {
  const all = ALL_LESSONS.flatMap((l) => quizzes(l).map((q) => [l.id, q] as const));

  it.each(all.map(([id, q], i) => [`${id} #${i}`, q] as const))('%s', (_n, q) => {
    expect(q.answer).toBeGreaterThanOrEqual(0);
    expect(q.answer).toBeLessThan(q.options.length);
    expect(new Set(q.options).size).toBe(q.options.length);
    expect(q.options.length).toBeGreaterThanOrEqual(2);
    for (const k of Object.keys(q.wrong ?? {})) {
      expect(Number(k)).not.toBe(q.answer);
      expect(Number(k)).toBeLessThan(q.options.length);
    }
    if (q.full) expect(q.full).not.toContain('___');
    expect(q.why.length).toBeGreaterThan(3);
  });

  it('am / is / are gaps agree with the subject', () => {
    let checked = 0;
    for (const [, q] of all) {
      if (!q.stem?.includes('___') || !q.options.includes('am')) continue;
      const subject = q.stem.split(' ___')[0];
      expect(q.options[q.answer], q.stem).toBe(beFor(subject));
      checked++;
    }
    expect(checked).toBeGreaterThanOrEqual(8);
  });

  it("isn't / aren't gaps agree with the subject", () => {
    for (const [, q] of all) {
      if (!q.stem?.includes('___') || !q.options.includes("isn't")) continue;
      const subject = q.stem.split(' ___')[0];
      expect(q.options[q.answer]).toBe(beFor(subject) === 'is' ? "isn't" : "aren't");
    }
  });

  it('pronoun questions match the subject', () => {
    const qs = quizzes(LESSON_BY_ID.pronouns).filter((q) => q.prompt.startsWith('איזה כינוי גוף'));
    expect(qs.length).toBeGreaterThanOrEqual(6);
    for (const q of qs) expect(q.options[q.answer], q.stem).toBe(pronounFor(q.stem!));
  });

  it('worked examples in the pronouns lesson give the right pronoun (at least 8)', () => {
    const steps = blocksOf(LESSON_BY_ID.pronouns).filter((b): b is Extract<Block, { t: 'steps' }> => b.t === 'steps');
    expect(steps.length).toBeGreaterThanOrEqual(8);
    for (const s of steps) expect(s.result, s.stem).toBe(pronounFor(s.stem!));
  });

  it('worked To Be examples are solved correctly', () => {
    const steps = blocksOf(LESSON_BY_ID.tobe).filter((b): b is Extract<Block, { t: 'steps' }> => b.t === 'steps');
    expect(steps.length).toBeGreaterThanOrEqual(7);
    for (const s of steps) {
      const subject = s.stem!.split(' ___')[0];
      expect(s.steps[1].a, s.stem).toBe(pronounFor(subject));
      expect(s.steps[2].a, s.stem).toBe(beFor(subject));
      expect(s.result).toBe(s.stem!.replace('___', beFor(subject)));
    }
  });

  it('swap animations keep the verb and use the right pronoun', () => {
    for (const l of ALL_LESSONS)
      for (const b of blocksOf(l))
        if (b.t === 'swap') {
          expect(b.from).toContain(b.word);
          expect(b.by, b.from).toBe(pronounFor(b.word));
        }
  });

  it('sentence builders produce a correct sentence', () => {
    for (const l of ALL_LESSONS)
      for (const b of blocksOf(l))
        if (b.t === 'build') {
          const words = b.slots.map((s) => s.options[s.answer]);
          expect(`${words.join(' ')}.`).toBe(b.result);
          expect(words[1]).toBe(beFor(words[0]));
          for (const s of b.slots) expect(s.answer).toBeGreaterThanOrEqual(0);
        }
  });

  it('"not" goes right after am / is / are', () => {
    for (const l of ALL_LESSONS)
      for (const b of blocksOf(l)) {
        if (b.t === 'place' || (b.t === 'insert' && b.word === 'not')) {
          expect(['am', 'is', 'are']).toContain(b.words[b.at - 1]);
        }
        if (b.t === 'insert' && b.word !== 'not') expect(b.word).toBe(beFor(b.words.slice(0, b.at).join(' ')));
      }
  });

  it('listening activities have a valid answer that is really said', () => {
    for (const l of ALL_LESSONS)
      for (const b of blocksOf(l))
        if (b.t === 'listen') {
          expect(b.answer).toBeLessThan(b.options.length);
          const said = b.options[b.answer];
          const digits: Record<string, string> = { '12': 'twelve', '13': 'thirteen', '20': 'twenty', '30': 'thirty' };
          expect(b.text.toLowerCase()).toContain((digits[said] ?? said).toLowerCase());
        }
  });
});

describe('lessons: vocabulary', () => {
  it('teaches all 47 words exactly once, in groups of 4–6 from one page', () => {
    const ids = VOCAB_LESSONS.flatMap((l) => blocksOf(l).filter((b): b is Extract<Block, { t: 'word' }> => b.t === 'word').map((b) => b.id));
    expect(ids).toHaveLength(47);
    expect(new Set(ids).size).toBe(47);
    expect([...ids].sort()).toEqual(VOCABULARY.map((w) => w.id).sort());
    for (const l of VOCAB_LESSONS) {
      const words = blocksOf(l).filter((b): b is Extract<Block, { t: 'word' }> => b.t === 'word');
      expect(words.length).toBeGreaterThanOrEqual(4);
      expect(words.length).toBeLessThanOrEqual(6);
      const pages = new Set(words.map((w) => VOCABULARY.find((v) => v.id === w.id)!.page));
      expect(pages.size).toBe(1);
    }
  });

  it('meaning questions use the word list translations', () => {
    for (const l of VOCAB_LESSONS)
      for (const q of quizzes(l))
        if (q.prompt === 'מה הפירוש?') {
          const w = VOCABULARY.find((v) => v.en === q.stem)!;
          expect(q.options[q.answer]).toBe(w.he);
        }
  });

  it('covers the confusing pairs teach/study, throw/kick, her/their, play, like', () => {
    const titles = VOCAB_LESSONS.flatMap((l) => l.screens.map((s) => s.title));
    for (const t of ['Throw או Kick?', 'Play: לנגן או לשחק?', 'Teach או Study?', 'Her או Their?', 'Like: כמו או לאהוב?']) expect(titles).toContain(t);
  });
});

describe('lessons: art, words and gender', () => {
  it('every illustration exists', () => {
    for (const l of ALL_LESSONS) {
      const names: string[] = [l.art];
      for (const b of blocksOf(l)) {
        if (b.t === 'art') names.push(b.name);
        if (b.t === 'arts') names.push(...b.items.map((i) => i.name));
        if (b.t === 'card' && b.art) names.push(b.art);
        if (b.t === 'quiz' && b.art) names.push(b.art);
        if (b.t === 'build' && b.art) names.push(b.art);
        if (b.t === 'compare') names.push(...b.rows.map((r) => r.art));
        if (b.t === 'opp') names.push(...b.rows.flatMap((r) => [r.artA, r.artB]));
      }
      for (const n of names) expect(LESSON_ART_KEYS.includes(n) || n === 'lesson-we-mascot' || hasIllustration(n), `${l.id}: ${n}`).toBe(true);
    }
  });

  it('uses only adjectives from the app list', () => {
    for (const l of ALL_LESSONS)
      for (const b of blocksOf(l)) {
        if (b.t === 'adj' && b.words !== 'all') for (const w of b.words) expect(ADJECTIVES.some((a) => a.en === w), w).toBe(true);
        if (b.t === 'opp') for (const r of b.rows) for (const w of [r.a, r.b]) expect(ADJECTIVES.some((a) => a.en === w), w).toBe(true);
      }
  });

  it('gender tokens resolve for boys, girls and neutral', () => {
    for (const l of ALL_LESSONS)
      for (const s of strings(l))
        for (const gender of ['m', 'f', 'n'] as const) {
          const out = g(s, gender);
          expect(out, s).not.toMatch(/[{}]/);
        }
  });
});

describe('"I need an explanation" during practice', () => {
  it('finds a lesson for every practice question (except enrichment and phonics)', () => {
    for (const q of allQuestions()) {
      if (q.skill === 'phonics' || q.skill === 'enrichment') continue;
      expect(lessonForQuestion(q), q.id).toBeTruthy();
    }
  });

  it('sends negative To Be questions to the "not" lesson', () => {
    expect(lessonForQuestion({ skill: 'tobe', itemId: 'tobe:neg:is' })?.id).toBe('negative');
    expect(lessonForQuestion({ skill: 'tobe', itemId: 'tobe:contr' })?.id).toBe('negative');
    expect(lessonForQuestion({ skill: 'tobe', itemId: 'tobe:aff:am' })?.id).toBe('tobe');
    expect(lessonForQuestion({ skill: 'vocab', itemId: 'vocab:throw' })?.id).toBe('vocab-42-2');
  });
});
