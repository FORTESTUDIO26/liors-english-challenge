import type { BeVerb, WritingTask } from '../types';

/**
 * Writing tasks: Pronoun + am/is/are (+ not) + adjective.
 * Each task lists every accepted subject and adjective, so the checker
 * can accept valid alternatives (e.g. "The dog is wet." / "It is wet.").
 * `promptHe` is the Hebrew meaning; gender tokens {m|f|n} adapt it to the user.
 */

type Row = [string, string[], BeVerb, boolean, string[], string, 1 | 2 | 3, string?];

const ROWS: Row[] = [
  // ---------- Level 1: translate – affirmative ----------
  ['אני {עייף|עייפה|עייף/ה}.', ['i'], 'am', false, ['tired'], 'I am tired.', 1],
  ['היא שמחה.', ['she'], 'is', false, ['happy'], 'She is happy.', 1],
  ['הם רעבים.', ['they'], 'are', false, ['hungry'], 'They are hungry.', 1],
  ['לו קר. (הוא)', ['he'], 'is', false, ['cold'], 'He is cold.', 1],
  ['אנחנו שמחים.', ['we'], 'are', false, ['happy'], 'We are happy.', 1],
  ['הכלב רטוב.', ['it', 'the dog'], 'is', false, ['wet'], 'It is wet.', 1],
  ['את מצחיקה.', ['you'], 'are', false, ['funny'], 'You are funny.', 1],
  ['היא עייפה.', ['she'], 'is', false, ['tired'], 'She is tired.', 1],
  ['הם רטובים.', ['they'], 'are', false, ['wet'], 'They are wet.', 1],
  ['אני {שמח|שמחה|שמח/ה}.', ['i'], 'am', false, ['happy'], 'I am happy.', 1],
  ['הוא רעב.', ['he'], 'is', false, ['hungry'], 'He is hungry.', 1],
  ['אנחנו עייפים.', ['we'], 'are', false, ['tired'], 'We are tired.', 1],
  ['היא גבוהה.', ['she'], 'is', false, ['tall'], 'She is tall.', 1],
  ['הם מצחיקים.', ['they'], 'are', false, ['funny'], 'They are funny.', 1],
  ['הוא חזק.', ['he'], 'is', false, ['strong'], 'He is strong.', 1],
  ['אנחנו צמאים.', ['we'], 'are', false, ['thirsty'], 'We are thirsty.', 1],
  ['אתם מוכנים.', ['you'], 'are', false, ['ready'], 'You are ready.', 1],
  ['זה גדול.', ['it'], 'is', false, ['big'], 'It is big.', 1],
  ['היא עצובה.', ['she'], 'is', false, ['sad'], 'She is sad.', 1],
  ['אני {רעב|רעבה|רעב/ה}.', ['i'], 'am', false, ['hungry'], 'I am hungry.', 1],

  // ---------- Level 2: pictures & names ----------
  ['{כתוב|כתבי|כתבו} משפט על התמונה. {התחל|התחילי|התחילו} ב-They.', ['they', 'the girls'], 'are', false, ['happy'], 'They are happy.', 2, 'kid-they-happy'],
  ['{כתוב|כתבי|כתבו} משפט על התמונה. {התחל|התחילי|התחילו} ב-She.', ['she', 'the girl'], 'is', false, ['hungry'], 'She is hungry.', 2, 'kid-she-hungry'],
  ['{כתוב|כתבי|כתבו} משפט על התמונה. {התחל|התחילי|התחילו} ב-He.', ['he', 'the boy'], 'is', false, ['cold'], 'He is cold.', 2, 'kid-he-cold'],
  ['{כתוב|כתבי|כתבו} משפט על התמונה. {התחל|התחילי|התחילו} ב-I.', ['i'], 'am', false, ['tired'], 'I am tired.', 2, 'kid-i-tired'],
  ['{כתוב|כתבי|כתבו} משפט על התמונה. {התחל|התחילי|התחילו} ב-They.', ['they', 'the children'], 'are', false, ['wet'], 'They are wet.', 2, 'kid-they-wet'],
  ['{כתוב|כתבי|כתבו} משפט על התמונה. {התחל|התחילי|התחילו} ב-She.', ['she', 'the girl'], 'is', false, ['thirsty'], 'She is thirsty.', 2, 'kid-she-thirsty'],
  ['{כתוב|כתבי|כתבו} משפט על התמונה. {התחל|התחילי|התחילו} ב-He.', ['he', 'the boy'], 'is', false, ['angry'], 'He is angry.', 2, 'kid-he-angry'],
  ['{כתוב|כתבי|כתבו} משפט על התמונה. {התחל|התחילי|התחילו} ב-We.', ['we'], 'are', false, ['happy'], 'We are happy.', 2, 'kid-we-happy'],
  ['דנה עייפה.', ['she', 'dana'], 'is', false, ['tired'], 'She is tired.', 2],
  ['הבנים רעבים.', ['they', 'the boys'], 'are', false, ['hungry'], 'They are hungry.', 2],
  ['אמא ואני שמחות.', ['we', 'mom and i', 'my mother and i', 'my mom and i'], 'are', false, ['happy'], 'We are happy.', 2],
  ['{כתוב|כתבי|כתבו} משפט חיובי מהמילים: I / funny', ['i'], 'am', false, ['funny'], 'I am funny.', 2],

  // ---------- Level 3: negative ----------
  ['אני לא {עייף|עייפה|עייף/ה}.', ['i'], 'am', true, ['tired'], 'I am not tired.', 3],
  ['היא לא רעבה.', ['she'], 'is', true, ['hungry'], 'She is not hungry.', 3],
  ['הם לא רטובים.', ['they'], 'are', true, ['wet'], 'They are not wet.', 3],
  ['לו לא קר. (הוא)', ['he'], 'is', true, ['cold'], 'He is not cold.', 3],
  ['אנחנו לא עצובים.', ['we'], 'are', true, ['sad'], 'We are not sad.', 3],
  ['הכלב לא גדול.', ['it', 'the dog'], 'is', true, ['big'], 'It is not big.', 3],
  ['אתה לא עייף.', ['you'], 'are', true, ['tired'], 'You are not tired.', 3],
  ['היא לא עצובה.', ['she'], 'is', true, ['sad'], 'She is not sad.', 3],
  ['הם לא צמאים.', ['they'], 'are', true, ['thirsty'], 'They are not thirsty.', 3],
  ['אני לא {רעב|רעבה|רעב/ה}.', ['i'], 'am', true, ['hungry'], 'I am not hungry.', 3],
  ['הוא לא שמח.', ['he'], 'is', true, ['happy'], 'He is not happy.', 3],
  ['אנחנו לא מוכנים.', ['we'], 'are', true, ['ready'], 'We are not ready.', 3],
  ['{כתוב|כתבי|כתבו} משפט שלילי מהמילים: She / happy', ['she'], 'is', true, ['happy'], 'She is not happy.', 3],
  ['{כתוב|כתבי|כתבו} משפט שלילי מהמילים: They / cold', ['they'], 'are', true, ['cold'], 'They are not cold.', 3],
];

export const WRITING_TASKS: WritingTask[] = ROWS.map(([promptHe, subjects, verb, negative, adjectives, model, level, picture], i) => ({
  id: `w${String(i + 1).padStart(2, '0')}`,
  promptHe,
  subjects,
  verb,
  negative,
  adjectives,
  model,
  level,
  picture,
}));

/** progress item for a writing task: by verb group and polarity */
export function writingItemId(t: WritingTask): string {
  return `write:${t.negative ? 'neg' : 'aff'}:${t.verb}`;
}

export const WRITING_UNITS = ['write:aff:am', 'write:aff:is', 'write:aff:are', 'write:neg:am', 'write:neg:is', 'write:neg:are'];
