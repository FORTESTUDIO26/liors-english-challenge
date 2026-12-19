import type { ExamAttempt, Question, TypeQuestion, WriteQuestion } from '../types';
import { EXAMS, SECTION_INFO, SECTION_ORDER, type ExamSectionId } from '../data/exams';
import { LISTENING_BY_ID } from '../data/listening';
import { READING_BY_ID } from '../data/reading';
import { WORD_BY_ID } from '../data/vocabulary';
import { WRITING_TASKS } from '../data/writing';
import { allQuestions, passageQuestion, questionById, vocabQuestion } from './questionBank';
import { checkSentence } from './writingChecker';
import { normalizeEn, seeded, shuffle, typoDistance } from '../utils/text';

export interface ExamQuestion {
  key: string;
  section: ExamSectionId | 'mixed';
  points: number;
  q: Question;
  /** passage to show with the question */
  passageId?: string;
}

export interface BuiltExam {
  id: string;
  title: string;
  questions: ExamQuestion[];
  total: number;
  quick: boolean;
}

export function buildExam(id: string, quickIds?: string[]): BuiltExam {
  if (id === 'quick') {
    const ids = quickIds ?? pickQuickIds(Date.now());
    const questions = ids
      .map((qid) => questionById(qid))
      .filter((q): q is Question => !!q)
      .map((q, i) => ({ key: `Q-${i}`, section: 'mixed' as const, points: 10, q }));
    return { id: 'quick', title: 'מבחן קצר – 10 שאלות', questions, total: questions.length * 10, quick: true };
  }
  const spec = EXAMS.find((e) => e.id === id);
  if (!spec) throw new Error(`Unknown exam ${id}`);
  const qs: ExamQuestion[] = [];
  const L = LISTENING_BY_ID[spec.listening];
  L.questions.slice(0, 5).forEach((pq, i) =>
    qs.push({ key: `L-${i}`, section: 'listening', points: SECTION_INFO.listening.points, q: passageQuestion(L, pq, true), passageId: L.id }),
  );
  spec.vocab.forEach(([wid, mode], i) => {
    const q = vocabQuestion(WORD_BY_ID[wid], mode, seeded(i + 1));
    if (q) qs.push({ key: `V-${i}`, section: 'vocab', points: SECTION_INFO.vocab.points, q });
  });
  spec.pronouns.forEach((qid, i) => qs.push({ key: `P-${i}`, section: 'pronouns', points: SECTION_INFO.pronouns.points, q: questionById(qid)! }));
  spec.tobe.forEach((qid, i) => qs.push({ key: `B-${i}`, section: 'tobe', points: SECTION_INFO.tobe.points, q: questionById(qid)! }));
  const R = READING_BY_ID[spec.reading];
  R.questions.slice(0, 5).forEach((pq, i) =>
    qs.push({ key: `R-${i}`, section: 'reading', points: SECTION_INFO.reading.points, q: passageQuestion(R, pq, true), passageId: R.id }),
  );
  spec.writing.forEach((wid, i) => {
    const t = WRITING_TASKS.find((x) => x.id === wid)!;
    const q: WriteQuestion = {
      id: `ex-${spec.id}-w${i}`,
      kind: 'write',
      skill: 'writing',
      itemId: `write:${t.negative ? 'neg' : 'aff'}:${t.verb}`,
      mode: 'exam-write',
      prompt: t.promptHe.startsWith('{') ? t.promptHe : `{כתוב|כתבי|כתבו} באנגלית: "${t.promptHe}"`,
      picture: t.picture,
      task: t,
    };
    qs.push({ key: `W-${i}`, section: 'writing', points: SECTION_INFO.writing.points, q });
  });
  const total = qs.reduce((s, q) => s + q.points, 0);
  return { id: spec.id, title: spec.title, questions: qs, total, quick: false };
}

/** 10 mixed questions: 4 vocabulary, 2 pronouns, 3 To Be, 1 writing */
export function pickQuickIds(seed: number): string[] {
  const rnd = seeded(seed);
  const bank = allQuestions();
  const take = (filter: (q: Question) => boolean, n: number) =>
    shuffle(bank.filter(filter), rnd)
      .slice(0, n)
      .map((q) => q.id);
  return [
    ...take((q) => q.skill === 'vocab' && ['en-he', 'he-en', 'cloze'].includes(q.mode), 4),
    ...take((q) => q.skill === 'pronouns' && q.mode !== 'picture', 2),
    ...take((q) => q.skill === 'tobe' && q.kind === 'choice' && q.mode !== 'picture', 3),
    ...take((q) => q.skill === 'writing' && !q.picture, 1),
  ];
}

/* ------------------------------ grading ------------------------------ */

export function isTypeAnswerCorrect(q: TypeQuestion, value: string): boolean {
  const v = normalizeEn(value).replace(/[.!?]+$/, '');
  if (!v) return false;
  return q.answers.some((a) => {
    const target = normalizeEn(a).replace(/[.!?]+$/, '');
    if (target === v) return true;
    // short answers in reading: allow a tiny typo for longer words (not numbers)
    if (q.spell) return false;
    if (/\d/.test(target) || target.length < 5) return false;
    return typoDistance(target, v) <= 1;
  });
}

/** fraction 0..1 of the question's points */
export function gradeAnswer(q: Question, answer: unknown): number {
  if (answer == null) return 0;
  switch (q.kind) {
    case 'choice': {
      const sel = (answer as string[]) ?? [];
      return sel.length === q.correct.length && q.correct.every((c) => sel.includes(c)) ? 1 : 0;
    }
    case 'type':
      return isTypeAnswerCorrect(q, String(answer)) ? 1 : 0;
    case 'order': {
      const seq = (answer as string[]) ?? [];
      return q.answers.some((a) => a.length === seq.length && a.every((t, i) => t === seq[i])) ? 1 : 0;
    }
    case 'write': {
      const r = checkSentence(String(answer), q.task);
      return r.points.total / 5;
    }
    case 'match':
      return 0;
  }
}

export function isAnswered(q: Question, answer: unknown): boolean {
  if (answer == null) return false;
  if (Array.isArray(answer)) return q.kind === 'order' ? answer.length === q.tokens.length : answer.length > 0;
  return String(answer).trim().length > 0;
}

export interface ExamResult {
  score: number;
  total: number;
  sections: Record<string, { got: number; max: number }>;
  perQuestion: { key: string; got: number; max: number }[];
}

export function scoreExam(exam: BuiltExam, attempt: ExamAttempt): ExamResult {
  const sections: Record<string, { got: number; max: number }> = {};
  const perQuestion: ExamResult['perQuestion'] = [];
  let score = 0;
  for (const eq of exam.questions) {
    const frac = gradeAnswer(eq.q, attempt.answers[eq.key]);
    const got = Math.round(frac * eq.points * 100) / 100;
    score += got;
    const s = (sections[eq.section] ??= { got: 0, max: 0 });
    s.got += got;
    s.max += eq.points;
    perQuestion.push({ key: eq.key, got, max: eq.points });
  }
  return { score: Math.round(score * 10) / 10, total: exam.total, sections, perQuestion };
}

export function newAttempt(examId: string, now: number, timeLimitMin?: number, questionIds?: string[]): ExamAttempt {
  return {
    examId,
    startedAt: now,
    updatedAt: now,
    answers: {},
    flagged: [],
    current: 0,
    listenCounts: {},
    submitted: false,
    timeLimitMin,
    questionIds,
  };
}

export { SECTION_ORDER, SECTION_INFO };
