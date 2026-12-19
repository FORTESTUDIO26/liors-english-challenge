/**
 * Adjectives for describing sentences (Pronoun + am/is/are + adjective).
 * `core` = from page 13 of the book. The rest are suggested practice words
 * (not yet verified against the notebook) – parents can edit/extend them
 * from the parents screen. Custom words are stored locally.
 */
export interface Adjective {
  en: string;
  he: string;
  /** masculine / feminine / plural Hebrew forms for prompts */
  heF?: string;
  heP?: string;
  heFP?: string;
  core?: boolean;
  /** illustration mood key for the Kid illustration */
  mood?: string;
  custom?: boolean;
}

export const ADJECTIVES: Adjective[] = [
  { en: 'funny', he: 'מצחיק', heF: 'מצחיקה', heP: 'מצחיקים', heFP: 'מצחיקות', core: true, mood: 'funny' },
  { en: 'cold', he: 'קר', heF: 'קרה', heP: 'קרים', heFP: 'קרות', core: true, mood: 'cold' },
  { en: 'hungry', he: 'רעב', heF: 'רעבה', heP: 'רעבים', heFP: 'רעבות', core: true, mood: 'hungry' },
  { en: 'wet', he: 'רטוב', heF: 'רטובה', heP: 'רטובים', heFP: 'רטובות', core: true, mood: 'wet' },
  { en: 'happy', he: 'שמח', heF: 'שמחה', heP: 'שמחים', heFP: 'שמחות', core: true, mood: 'happy' },
  { en: 'tired', he: 'עייף', heF: 'עייפה', heP: 'עייפים', heFP: 'עייפות', core: true, mood: 'tired' },
  { en: 'sad', he: 'עצוב', heF: 'עצובה', heP: 'עצובים', heFP: 'עצובות', mood: 'sad' },
  { en: 'tall', he: 'גבוה', heF: 'גבוהה', heP: 'גבוהים', heFP: 'גבוהות', mood: 'tall' },
  { en: 'short', he: 'נמוך', heF: 'נמוכה', heP: 'נמוכים', heFP: 'נמוכות', mood: 'short' },
  { en: 'strong', he: 'חזק', heF: 'חזקה', heP: 'חזקים', heFP: 'חזקות', mood: 'strong' },
  { en: 'weak', he: 'חלש', heF: 'חלשה', heP: 'חלשים', heFP: 'חלשות' },
  { en: 'smart', he: 'חכם', heF: 'חכמה', heP: 'חכמים', heFP: 'חכמות' },
  { en: 'beautiful', he: 'יפה', heF: 'יפה', heP: 'יפים', heFP: 'יפות' },
  { en: 'thirsty', he: 'צמא', heF: 'צמאה', heP: 'צמאים', heFP: 'צמאות', mood: 'thirsty' },
  { en: 'angry', he: 'כועס', heF: 'כועסת', heP: 'כועסים', heFP: 'כועסות', mood: 'angry' },
  { en: 'big', he: 'גדול', heF: 'גדולה', heP: 'גדולים', heFP: 'גדולות' },
  { en: 'small', he: 'קטן', heF: 'קטנה', heP: 'קטנים', heFP: 'קטנות' },
  { en: 'young', he: 'צעיר', heF: 'צעירה', heP: 'צעירים', heFP: 'צעירות' },
  { en: 'old', he: 'מבוגר', heF: 'מבוגרת', heP: 'מבוגרים', heFP: 'מבוגרות' },
  { en: 'kind', he: 'אדיב', heF: 'אדיבה', heP: 'אדיבים', heFP: 'אדיבות' },
  { en: 'fast', he: 'מהיר', heF: 'מהירה', heP: 'מהירים', heFP: 'מהירות' },
  { en: 'slow', he: 'איטי', heF: 'איטית', heP: 'איטיים', heFP: 'איטיות' },
  { en: 'ready', he: 'מוכן', heF: 'מוכנה', heP: 'מוכנים', heFP: 'מוכנות' },
  { en: 'sweet', he: 'מתוק', heF: 'מתוקה', heP: 'מתוקים', heFP: 'מתוקות' },
];

/** Adjectives with a clear facial-expression picture */
export const PICTURE_ADJECTIVES = ['happy', 'sad', 'tired', 'hungry', 'cold', 'wet', 'angry', 'thirsty', 'funny'];

/** All adjective words the writing checker knows (used to detect wrong-but-real words) */
export function adjectiveWords(custom: Adjective[] = []): string[] {
  return [...ADJECTIVES, ...custom].map((a) => a.en.toLowerCase());
}
