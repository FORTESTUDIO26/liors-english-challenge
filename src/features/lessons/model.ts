/**
 * Beginner lessons ("לומדים מההתחלה").
 *
 * A lesson is a list of short screens. Every screen belongs to one of the
 * 7 fixed stages and deals with one idea only. Activities inside a lesson
 * are for learning only: they never touch scores or progress.
 *
 * Hebrew text may contain the app's gender tokens {masc|fem|neutral}.
 * Inside Hebrew text, English words are isolated automatically (MixedText).
 */

export const STAGE_TITLES = [
  'מה נלמד היום?',
  'מה זה בכלל?',
  'בואו נראה איך זה עובד',
  'לומדים יחד',
  'עכשיו ננסה ביחד',
  'ניסיון עצמאי',
  'סיכום',
] as const;

export type Stage = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export type Be = 'am' | 'is' | 'are';

export interface QuizBlock {
  t: 'quiz';
  /** Hebrew instruction */
  prompt: string;
  /** English stem shown big (use ___ for a gap) */
  stem?: string;
  /** Hebrew stem (for "which pronoun replaces…" in Hebrew) */
  stemHe?: string;
  /** spoken instead of shown (listening) */
  audio?: string;
  audioOnly?: boolean;
  art?: string;
  options: string[];
  /** index of the right option */
  answer: number;
  /** Hebrew hint, offered on guided screens */
  hint?: string;
  /** explanation shown when the answer is right (and after a mistake) */
  why: string;
  /** specific explanation for a wrong option (by option index) */
  wrong?: Record<number, string>;
  /** extra illustration shown after a mistake */
  extra?: Block;
  /** the full English sentence to show and read after a right answer */
  full?: string;
}

export interface BuildSlot {
  /** Hebrew question: "על מי מדברים?" */
  ask: string;
  options: string[];
  answer: number;
  why: string;
  wrong?: Record<number, string>;
}

export type Block =
  /** Hebrew paragraph */
  | { t: 'say'; text: string; big?: boolean }
  /** Hebrew sentences (e.g. "ליאור אוהבת להתעמל."), `mark` words are highlighted */
  | { t: 'he'; lines: string[]; mark?: string[]; repeat?: string }
  /** English sentence with audio. `mark` = highlighted words, `verbs` = colour am/is/are */
  | { t: 'en'; text: string; he?: string; mark?: string[]; verbs?: boolean; big?: boolean }
  /** several English sentences in one card */
  | { t: 'ens'; rows: { text: string; he?: string; mark?: string[] }[]; verbs?: boolean }
  /** illustration (existing app art or lesson art) */
  | { t: 'art'; name: string; label?: string; size?: 'sm' | 'md' | 'lg'; caption?: string }
  | { t: 'arts'; items: { name: string; label?: string; caption: string; en?: string }[] }
  /** animated replacement of a word: "Dan is happy." → "He is happy." */
  | { t: 'swap'; from: string; word: string; by: string; he?: string; verbs?: boolean }
  /** animated insertion: "I happy." + am → "I am happy." */
  | { t: 'insert'; words: string[]; at: number; word: string; he?: string; wrongFirst?: boolean; verbs?: boolean }
  /** the learner chooses where a word goes */
  | { t: 'place'; words: string[]; word: string; at: number; why: string; he?: string; verbs?: boolean }
  /** wrong / right pair */
  | { t: 'fix'; wrong: string; right: string; why: string; verbs?: boolean }
  /** memory tip */
  | { t: 'tip'; text: string }
  /** a pronoun / word card */
  | { t: 'card'; en: string; he: string; art?: string; text?: string; note?: string; big?: boolean }
  /** am / is / are group */
  | { t: 'group'; be: Be; who: string[]; text?: string }
  /** worked example, revealed step by step */
  | { t: 'steps'; stem?: string; stemHe?: string; mark?: string[]; steps: { q: string; a: string }[]; result?: string; resultHe?: string; verbs?: boolean }
  | QuizBlock
  /** build a sentence from three parts: מי? / am-is-are / איך? */
  | { t: 'build'; art?: string; he?: string; slots: [BuildSlot, BuildSlot, BuildSlot]; result: string }
  /** short English text with optional highlighted line and words */
  | { t: 'text'; title?: string; lines: string[]; markLine?: number; mark?: string[]; he?: string[] }
  /** two-column table */
  | { t: 'table'; head?: [string, string]; rows: [string, string][]; /** which column is English */ en?: 0 | 1 | 'both' }
  /** question words: English + Hebrew + what we look for */
  | { t: 'qwords'; rows: { en: string; he: string; look: string }[] }
  /** listening focus activity: listen for one detail at a time */
  | { t: 'listen'; text: string; focus: string; options: string[]; answer: number; why: string; hideText?: boolean }
  /** sounds-alike pairs: thirteen / thirty */
  | { t: 'pairs'; rows: { a: string; b: string; ha: string; hb: string; tip: string }[] }
  /** pronoun comparison: who speaks, to whom, about whom */
  | { t: 'compare'; rows: { en: string; art: string; text: string; ex: string; exTo: string }[] }
  /** adjective cards from the app's adjective list ('all' = the whole list, incl. words added by parents) */
  | { t: 'adj'; words: string[] | 'all' }
  /** one vocabulary word, from the app's word list (picture/situation, audio, meaning, sentence, usage) */
  | { t: 'word'; id: string }
  /** a row of English words */
  | { t: 'chips'; words: string[] }
  /** opposite adjectives side by side */
  | { t: 'opp'; rows: { a: string; b: string; artA: string; artB: string }[] }
  /** the three parts of a sentence */
  | { t: 'parts'; who: string; verb: string; how: string; result?: string };

export interface Screen {
  stage: Stage;
  /** short screen title (one idea) */
  title: string;
  blocks: Block[];
  /** "אפשר עוד דוגמה?" – each entry is another, different example */
  more?: Block[][];
}

export interface Lesson {
  id: string;
  /** Hebrew title (may contain gender tokens) */
  title: string;
  /** one line under the title */
  desc: string;
  /** illustration key for the entry card */
  art: string;
  /** where "מעבר לתרגול" goes */
  practice: string;
  practiceLabel: string;
  /** the topic screen the lesson belongs to */
  topic: string;
  screens: Screen[];
}

/** every lesson must cover all 7 stages, in order */
export function stagesOf(lesson: Lesson): Stage[] {
  return lesson.screens.map((s) => s.stage);
}
