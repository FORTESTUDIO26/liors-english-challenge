/* ------------------------------------------------------------------ */
/*  Shared types. Content types are separate from progress types.      */
/* ------------------------------------------------------------------ */

export type Gender = 'f' | 'm' | 'n';
export type ThemeId = 'gym' | 'space' | 'sports';

/** Illustration keys – rendered by components/illustrations */
export type IllKey = string;

/* ----------------------------- Content ----------------------------- */

export interface Example {
  en: string;
  he: string;
}

export interface Cloze {
  /** sentence with ___ where the word goes */
  sentence: string;
  /** Hebrew translation of the full sentence */
  he: string;
  /** options (english) – first one is the correct answer */
  options: string[];
}

export type VocabPage = 20 | 26 | 34 | 42;

export interface VocabWord {
  id: string;
  page: VocabPage;
  chapter: string;
  en: string;
  he: string;
  heAlt: string[];
  pos: string;
  examples: [Example, Example];
  /** ids of other words that make good distractors */
  distractors: string[];
  /** ids / free words that are easily confused with this word */
  confusables: string[];
  difficulty: 1 | 2 | 3;
  tip?: string;
  /** illustration key, only for words that can be pictured clearly */
  picture?: IllKey;
  clozes: Cloze[];
}

export interface VocabChapter {
  page: VocabPage;
  title: string;
  titleHe: string;
  color: 'orange' | 'blue' | 'purple' | 'green';
  icon: IllKey;
}

/** Generic single-question content used by all practice runners */
export interface ChoiceOption {
  id: string;
  /** visible label */
  label: string;
  /** language of label – controls dir & font */
  lang: 'en' | 'he';
  /** optional picture instead of / in addition to text */
  picture?: IllKey;
  /** explanation shown when this (wrong) option is chosen. Hebrew, may contain gender tokens */
  why?: string;
}

export type Skill =
  | 'vocab'
  | 'pronouns'
  | 'tobe'
  | 'writing'
  | 'listening'
  | 'reading'
  | 'confusables'
  | 'spelling'
  | 'phonics'
  | 'enrichment';

export interface QuestionBase {
  id: string;
  skill: Skill;
  /** progress item id this question trains */
  itemId: string;
  /** question type (used for "practice in more than one task type") */
  mode: string;
  /** Hebrew instruction (may contain gender tokens) */
  prompt: string;
  /** English stem (sentence / word) shown big & LTR */
  stem?: string;
  /** text to speak for audio questions or the speaker button */
  audio?: string;
  /** if true, the stem is hidden (listening) */
  audioOnly?: boolean;
  picture?: IllKey;
  /** optional hint (Hebrew) */
  hint?: string;
  /** explanation of the rule shown after answering (Hebrew) */
  explain?: string;
  /** model sentence to show after answering */
  model?: string;
  /** helper words (not from the required list) used in this question */
  helperWords?: string[];
}

export interface ChoiceQuestion extends QuestionBase {
  kind: 'choice';
  options: ChoiceOption[];
  /** ids of correct options. More than one → multi-select */
  correct: string[];
  /** layout of options */
  layout?: 'list' | 'grid' | 'pictures';
}

export interface MatchQuestion extends QuestionBase {
  kind: 'match';
  pairs: { id: string; left: string; right: string; leftLang: 'en' | 'he'; rightLang: 'en' | 'he'; itemId: string }[];
}

export interface OrderQuestion extends QuestionBase {
  kind: 'order';
  tokens: string[];
  /** accepted orders (each as array of tokens) */
  answers: string[][];
}

export interface TypeQuestion extends QuestionBase {
  kind: 'type';
  /** accepted answers (case-insensitive, normalised) */
  answers: string[];
  /** for spelling: letters shown with gaps, e.g. "h_bby" */
  pattern?: string;
  /** spelling sub-mode */
  spell?: 'missing' | 'scramble' | 'free';
  letters?: string[];
}

export interface WriteQuestion extends QuestionBase {
  kind: 'write';
  task: WritingTask;
}

export type Question = ChoiceQuestion | MatchQuestion | OrderQuestion | TypeQuestion | WriteQuestion;

/* ----------------------------- Writing ----------------------------- */

export type BeVerb = 'am' | 'is' | 'are';

export interface WritingTask {
  id: string;
  /** Hebrew instruction (gender tokens allowed) */
  promptHe: string;
  picture?: IllKey;
  /** accepted subjects, lower-case, e.g. ['she'] or ['they','the girls'] */
  subjects: string[];
  verb: BeVerb;
  negative: boolean;
  /** accepted adjectives (lower-case) */
  adjectives: string[];
  /** model answer */
  model: string;
  level: 1 | 2 | 3;
}

/* ----------------------------- Passages ----------------------------- */

export interface PassageLine {
  speaker?: string;
  text: string;
  he: string;
}

export interface PassageQuestion {
  id: string;
  type: 'mc' | 'tf' | 'open' | 'order' | 'title' | 'pronoun' | 'picture' | 'multi';
  /** English question */
  q: string;
  /** Hebrew helper (learning mode only) */
  qHe?: string;
  options?: string[];
  /** for picture type: illustration key per option */
  pictures?: IllKey[];
  /** index(es) of correct option for mc/tf/title/pronoun/picture/multi */
  answer?: number | number[];
  /** accepted answers for open questions */
  accept?: string[];
  /** for order questions: events in correct order */
  events?: string[];
  /** indexes of lines that contain the evidence */
  evidence: number[];
  /** Hebrew explanation how to find the answer */
  explainHe: string;
}

export interface Passage {
  id: string;
  title: string;
  titleHe: string;
  kind: 'listening' | 'reading';
  format: string;
  level: 1 | 2 | 3;
  illustration: IllKey;
  /** dialogue if lines have speakers */
  lines: PassageLine[];
  questions: PassageQuestion[];
  /** used in exams only */
  examOnly?: boolean;
}

/* ----------------------------- Progress ----------------------------- */

export type MasteryStatus = 'new' | 'weak' | 'learning' | 'mastered';

export interface ItemProgress {
  id: string;
  attempts: number;
  successes: number;
  errors: number;
  firstTrySuccesses: number;
  independentSuccesses: number;
  hintsUsed: number;
  lastAt: number;
  lastCorrect: boolean;
  streak: number;
  /** study sessions in which the item was practised */
  sessions: string[];
  /** study sessions with an independent success */
  indepSessions: string[];
  /** task types completed successfully */
  modes: string[];
  /** last results (true = independent success), newest last, max 8 */
  recent: boolean[];
  dueAt: number;
  /** wrong answers chosen (for "my mistakes") newest last, max 5 */
  wrongAnswers: string[];
  /** last mistake question id, for re-practice */
  lastQuestionId?: string;
  /** passage-type items: last and best score (0..1) */
  lastScore?: number;
  bestScore?: number;
  /** a mistake later corrected */
  fixed?: number;
}

export interface ExamAttempt {
  examId: string;
  startedAt: number;
  updatedAt: number;
  /** answers by question key */
  answers: Record<string, unknown>;
  flagged: string[];
  current: number;
  listenCounts: Record<string, number>;
  submitted: boolean;
  score?: number;
  sections?: Record<string, { got: number; max: number }>;
  timeLimitMin?: number;
  /** question ids for the short (random) exam */
  questionIds?: string[];
}

export interface Settings {
  examDate: string; // YYYY-MM-DD
  sessionMinutes: 5 | 10 | 15 | 20 | 30;
  sound: boolean;
  animations: boolean;
  textScale: 1 | 1.15 | 1.3;
  voiceURI?: string;
  rate: 0.75 | 0.9 | 1;
  /** word bank (correct + wrong words) where typing is needed; undefined = on */
  wordBank?: boolean;
}

export interface Profile {
  id: string;
  name: string;
  gender: Gender;
  theme: ThemeId;
  createdAt: number;
  settings: Settings;
}

export interface RoundLog {
  at: number;
  kind: string;
  total: number;
  correct: number;
  minutes: number;
}

export interface UserProgress {
  version: number;
  items: Record<string, ItemProgress>;
  xp: number;
  stars: number;
  achievements: Record<string, number>;
  exams: Record<string, ExamAttempt>;
  examHistory: { examId: string; at: number; score: number; sections: Record<string, { got: number; max: number }> }[];
  rounds: RoundLog[];
  activeMs: number;
  /** activity per local date: ms active */
  daily: Record<string, { ms: number; tasks: string[]; answered: number }>;
  session: { id: string; lastActive: number };
  totalAnswered: number;
  totalCorrect: number;
  bestStreak: number;
  writingFirstDone?: boolean;
}
