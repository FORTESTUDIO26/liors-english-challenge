import type { Skill } from '../../types';
import type { Lesson } from './model';
import { PRONOUNS_LESSON } from './content/pronouns';
import { TOBE_LESSON } from './content/tobe';
import { NEGATIVE_LESSON } from './content/negative';
import { ADJECTIVES_LESSON } from './content/adjectives';
import { SENTENCES_LESSON } from './content/sentences';
import { VOCAB_LESSONS } from './content/vocab';
import { READING_LESSON } from './content/reading';
import { LISTENING_LESSON } from './content/listening';

export const TOPIC_LESSONS: Lesson[] = [PRONOUNS_LESSON, TOBE_LESSON, NEGATIVE_LESSON, ADJECTIVES_LESSON, SENTENCES_LESSON, READING_LESSON, LISTENING_LESSON];

export const ALL_LESSONS: Lesson[] = [...TOPIC_LESSONS, ...VOCAB_LESSONS];

export const LESSON_BY_ID: Record<string, Lesson> = Object.fromEntries(ALL_LESSONS.map((l) => [l.id, l]));

/** lessons offered on each topic screen */
export const LESSONS_FOR_TOPIC: Record<string, Lesson[]> = {
  '/pronouns': [PRONOUNS_LESSON],
  '/grammar': [TOBE_LESSON, NEGATIVE_LESSON],
  '/writing': [ADJECTIVES_LESSON, SENTENCES_LESSON],
  '/reading': [READING_LESSON],
  '/listening': [LISTENING_LESSON],
  '/vocab': VOCAB_LESSONS,
};

/** the first vocabulary group lesson that teaches a word */
export function vocabLessonForWord(wordId: string): Lesson | undefined {
  return VOCAB_LESSONS.find((l) => l.screens.some((s) => s.blocks.some((b) => b.t === 'word' && b.id === wordId)));
}

/** which lesson explains the topic of a practice question ("אני צריכה הסבר") */
export function lessonForQuestion(q: { skill: Skill; itemId: string }): Lesson | undefined {
  switch (q.skill) {
    case 'pronouns':
      return PRONOUNS_LESSON;
    case 'tobe':
      return q.itemId.startsWith('tobe:neg') || q.itemId === 'tobe:contr' ? NEGATIVE_LESSON : TOBE_LESSON;
    case 'writing':
      return SENTENCES_LESSON;
    case 'reading':
      return READING_LESSON;
    case 'listening':
      return LISTENING_LESSON;
    case 'vocab':
    case 'spelling':
    case 'confusables': {
      const id = q.itemId.replace(/^(vocab|spell):/, '');
      return vocabLessonForWord(id) ?? VOCAB_LESSONS[0];
    }
    default:
      return undefined;
  }
}
