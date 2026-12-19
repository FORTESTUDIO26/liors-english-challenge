import { WORD_BY_ID } from '../data/vocabulary';
import { LISTENING_BY_ID } from '../data/listening';
import { READING_BY_ID } from '../data/reading';
import { PRONOUN_BY_ID, type PronounId } from '../data/pronouns';

export type Topic = 'vocab' | 'pronouns' | 'affirmative' | 'negative' | 'listening' | 'reading' | 'writing' | 'other';

export const TOPIC_TITLES: Record<Topic, string> = {
  vocab: 'אוצר מילים',
  pronouns: 'כינויי גוף',
  affirmative: 'To Be – משפטי חיוב',
  negative: 'To Be – משפטי שלילה',
  listening: 'הבנת הנשמע',
  reading: 'הבנת הנקרא',
  writing: 'כתיבה',
  other: 'תרגול נוסף',
};

export function topicOf(itemId: string): Topic {
  if (itemId.startsWith('vocab:')) return 'vocab';
  if (itemId.startsWith('pron:')) return 'pronouns';
  if (itemId.startsWith('tobe:aff')) return 'affirmative';
  if (itemId.startsWith('tobe:neg') || itemId === 'tobe:contr') return 'negative';
  if (itemId.startsWith('listen:')) return 'listening';
  if (itemId.startsWith('read:')) return 'reading';
  if (itemId.startsWith('write:')) return 'writing';
  return 'other';
}

export interface ItemInfo {
  title: string;
  /** English part for display */
  en?: string;
  rule: string;
  example?: string;
}

export function itemInfo(itemId: string): ItemInfo {
  const [kind, a, b] = itemId.split(':');
  if (kind === 'vocab' || kind === 'spell') {
    const w = WORD_BY_ID[a];
    if (!w) return { title: itemId, rule: '' };
    return { title: `${w.en} = ${w.he}`, en: w.en, rule: w.tip ?? `${w.en} פירושו ${w.he}.`, example: w.examples[0].en };
  }
  if (kind === 'pron') {
    const p = PRONOUN_BY_ID[a as PronounId];
    return { title: `כינוי הגוף ${p.id}`, en: p.id, rule: `${p.id} = ${p.he}. ${p.explainHe}`, example: `${p.id} ${p.be} happy.` };
  }
  if (kind === 'tobe') {
    if (a === 'contr') return { title: 'קיצורים', rule: "I'm = I am · isn't = is not · aren't = are not. אין amn't.", example: "She isn't tired." };
    const grp = b === 'am' ? 'I' : b === 'is' ? 'He / She / It' : 'You / We / They';
    if (a === 'aff') return { title: `${grp} + ${b}`, en: b, rule: `עם ${grp} משתמשים ב-${b}.`, example: b === 'am' ? 'I am happy.' : b === 'is' ? 'She is happy.' : 'They are happy.' };
    return { title: `${grp} + ${b} not`, en: `${b} not`, rule: `במשפט שלילי מוסיפים not אחרי ${b}.`, example: b === 'am' ? 'I am not tired.' : b === 'is' ? 'He is not hungry.' : 'They are not wet.' };
  }
  if (kind === 'write') {
    const grp = b === 'am' ? 'I' : b === 'is' ? 'He / She / It' : 'You / We / They';
    return {
      title: `כתיבה: ${grp} + ${b}${a === 'neg' ? ' not' : ''}`,
      rule: `מי? → ${b}${a === 'neg' ? ' not' : ''} → תיאור. אות גדולה בהתחלה ונקודה בסוף.`,
      example: b === 'am' ? `I am ${a === 'neg' ? 'not ' : ''}tired.` : b === 'is' ? `She is ${a === 'neg' ? 'not ' : ''}happy.` : `They are ${a === 'neg' ? 'not ' : ''}hungry.`,
    };
  }
  if (kind === 'listen') {
    const p = LISTENING_BY_ID[a];
    return { title: `האזנה: ${p?.title ?? a}`, en: p?.title, rule: 'מקשיבים לכל הקטע, ואז מחפשים את המילה החשובה בשאלה (מספר, יום, צבע, מקום).' };
  }
  if (kind === 'read') {
    const p = READING_BY_ID[a];
    return { title: `קריאה: ${p?.title ?? a}`, en: p?.title, rule: 'מחפשים בטקסט מילה מהשאלה, וקוראים את המשפט שלידה.' };
  }
  return { title: itemId, rule: '' };
}
