import type { ChoiceQuestion } from '../types';

/**
 * "Words that get mixed up" – special practice.
 * Words marked as helper words (fourteen, flower) are NOT on the required list.
 */
export interface ConfusableSet {
  id: string;
  title: string;
  words: string[];
  helperWords?: string[];
  explainHe: string;
  examples: { en: string; he: string }[];
  questions: { stem: string; options: string[]; answer: number; why: string; audio?: string; prompt?: string }[];
  /** required word ids this set trains */
  itemIds: string[];
}

export const CONFUSABLES: ConfusableSet[] = [
  {
    id: 'teach-study', title: 'teach / study', words: ['teach', 'study'], itemIds: ['teach', 'study'],
    explainHe: 'teach = ללמד מישהו אחר (המורה). study = ללמוד בעצמי (התלמיד).',
    examples: [
      { en: 'Teachers teach.', he: 'המורים מלמדים.' },
      { en: 'Students study.', he: 'התלמידים לומדים.' },
    ],
    questions: [
      { stem: 'Teachers ___ English.', options: ['teach', 'study'], answer: 0, why: 'המורים מלמדים אחרים – teach.' },
      { stem: 'Students ___ for the test.', options: ['teach', 'study'], answer: 1, why: 'התלמידים לומדים בעצמם – study.' },
      { stem: 'I am a student. I ___ English every day.', options: ['teach', 'study'], answer: 1, why: 'אני תלמיד/ה – אני לומד/ת: study.' },
      { stem: 'Ms. Levi is a teacher. She can ___ math.', options: ['teach', 'study'], answer: 0, why: 'מורה מלמדת – teach.' },
    ],
  },
  {
    id: 'her-their', title: 'her / their', words: ['her', 'their'], itemIds: ['her', 'their'],
    explainHe: 'her = שלה (של בת אחת). their = שלהם / שלהן (של כמה).',
    examples: [
      { en: 'This is Dana and her cat.', he: 'זאת דנה והחתול שלה.' },
      { en: 'Dan and Tom are with their dog.', he: 'דן ותום עם הכלב שלהם.' },
    ],
    questions: [
      { stem: 'This is Dana. ___ cat is white.', options: ['Her', 'Their'], answer: 0, why: 'Dana היא בת אחת – Her (שלה).' },
      { stem: 'This is Dan and Tom. ___ house is big.', options: ['Her', 'Their'], answer: 1, why: 'Dan and Tom – כמה אנשים – Their (שלהם).' },
      { stem: 'The girls are with ___ mother.', options: ['her', 'their'], answer: 1, why: 'the girls – הבנות (רבות) – their.' },
      { stem: 'Maya plays ___ guitar.', options: ['her', 'their'], answer: 0, why: 'Maya – בת אחת – her.' },
    ],
  },
  {
    id: 'throw-kick', title: 'throw / kick', words: ['throw', 'kick'], itemIds: ['throw', 'kick'],
    explainHe: 'kick = לבעוט ברגל. throw = לזרוק ביד.',
    examples: [
      { en: 'I kick the ball with my foot.', he: 'אני בועט בכדור ברגל.' },
      { en: 'I throw the ball with my hand.', he: 'אני זורק את הכדור ביד.' },
    ],
    questions: [
      { stem: 'In football, you ___ the ball with your foot.', options: ['throw', 'kick'], answer: 1, why: 'ברגל בועטים – kick.' },
      { stem: 'In basketball, you ___ the ball with your hands.', options: ['throw', 'kick'], answer: 0, why: 'בידיים זורקים – throw.' },
      { stem: '___ the ball into the goal!', options: ['Kick', 'Throw'], answer: 0, why: 'לתוך השער בכדורגל – בועטים: Kick.' },
    ],
  },
  {
    id: 'subject-student', title: 'subject / student', words: ['subject', 'student'], itemIds: ['subject', 'student'],
    explainHe: 'subject = מקצוע לימוד (מה לומדים). student = תלמיד/ה (מי לומד).',
    examples: [
      { en: 'English is my favorite subject.', he: 'אנגלית היא המקצוע האהוב עליי.' },
      { en: 'Lior is a student.', he: 'ליאור היא תלמידה.' },
    ],
    questions: [
      { stem: 'English is my favorite ___.', options: ['subject', 'student'], answer: 0, why: 'אנגלית היא מקצוע – subject.' },
      { stem: 'Lior is a ___ in grade 5.', options: ['subject', 'student'], answer: 1, why: 'ליאור היא תלמידה – student.' },
      { stem: 'There are forty ___s in the school.', options: ['subject', 'student'], answer: 1, why: 'אנשים בבית הספר – students.' },
    ],
  },
  {
    id: 'forty-fourteen', title: 'forty / fourteen', words: ['forty', 'fourteen'], helperWords: ['fourteen'], itemIds: ['forty'],
    explainHe: 'forty = 40 (בלי u!). fourteen = 14 (מילת עזר, לא ברשימה). ב-forty ההטעמה בהתחלה: FOR-ty. ב-fourteen ההטעמה בסוף: four-TEEN.',
    examples: [
      { en: 'There are forty students.', he: 'יש ארבעים תלמידים.' },
      { en: 'My brother is fourteen.', he: 'אחי בן ארבע־עשרה.' },
    ],
    questions: [
      { stem: '40 = ?', options: ['forty', 'fourteen'], answer: 0, why: '40 = forty. fourteen = 14.' },
      { stem: '14 = ?', options: ['forty', 'fourteen'], answer: 1, why: '14 = fourteen (מילת עזר).' },
      { stem: '', prompt: '{הקשב|הקשיבי|הקשיבו} ו{בחר|בחרי|בחרו} את המספר ששמעת.', audio: 'forty', options: ['40', '14'], answer: 0, why: 'שמעת forty = 40.' },
      { stem: 'How do you spell 40?', options: ['forty', 'fourty'], answer: 0, why: 'forty נכתב בלי u!' },
    ],
  },
  {
    id: 'flour-flower', title: 'flour / flower', words: ['flour', 'flower'], helperWords: ['flower'], itemIds: ['flour'],
    explainHe: 'flour = קמח. flower = פרח (מילת עזר). הן נשמעות כמעט אותו דבר, אבל נכתבות אחרת.',
    examples: [
      { en: 'We need flour for the cake.', he: 'אנחנו צריכים קמח לעוגה.' },
      { en: 'A rose is a flower.', he: 'ורד הוא פרח.' },
    ],
    questions: [
      { stem: 'We need ___ for the cake.', options: ['flour', 'flower'], answer: 0, why: 'לעוגה צריך קמח – flour.' },
      { stem: 'A rose is a ___.', options: ['flour', 'flower'], answer: 1, why: 'ורד הוא פרח – flower (מילת עזר).' },
      { stem: 'In Brazil, they throw eggs and ___ on the birthday boy.', options: ['flour', 'flower'], answer: 0, why: 'זורקים ביצים וקמח – flour.' },
    ],
  },
  {
    id: 'play', title: 'play – לנגן או לשחק?', words: ['play'], itemIds: ['play'],
    explainHe: 'play + כלי נגינה (the piano, the guitar) = לנגן. play + משחק או ספורט (football, games) = לשחק.',
    examples: [
      { en: 'I play the piano.', he: 'אני מנגנת בפסנתר.' },
      { en: 'We play football.', he: 'אנחנו משחקים כדורגל.' },
    ],
    questions: [
      { stem: 'She plays the guitar. → plays = ?', options: ['מנגנת', 'משחקת'], answer: 0, why: 'גיטרה היא כלי נגינה – לנגן.' },
      { stem: 'They play football. → play = ?', options: ['מנגנים', 'משחקים'], answer: 1, why: 'כדורגל הוא ספורט – לשחק.' },
      { stem: 'I play the piano every day. → play = ?', options: ['מנגן/ת', 'משחק/ת'], answer: 0, why: 'פסנתר – לנגן.' },
    ],
  },
  {
    id: 'like', title: 'like – כמו או אוהב?', words: ['like'], itemIds: ['like'],
    explainHe: 'בפרק שלנו like = כמו (She sings like a bird). כשמישהו אומר I like... המשמעות היא "אני אוהב/ת". ההקשר קובע!',
    examples: [
      { en: 'She sings like a bird.', he: 'היא שרה כמו ציפור.' },
      { en: 'I like candy.', he: 'אני אוהבת ממתקים.' },
    ],
    questions: [
      { stem: 'He runs like the wind. → like = ?', options: ['כמו', 'אוהב'], answer: 0, why: 'רץ כמו הרוח – כמו.' },
      { stem: 'I like music. → like = ?', options: ['כמו', 'אוהב/ת'], answer: 1, why: 'I like = אני אוהב/ת.' },
      { stem: 'My room is like your room. → like = ?', options: ['כמו', 'אוהב'], answer: 0, why: 'החדר שלי כמו החדר שלך.' },
    ],
  },
];

export function buildConfusableQuestions(): ChoiceQuestion[] {
  const qs: ChoiceQuestion[] = [];
  CONFUSABLES.forEach((set) => {
    set.questions.forEach((q, i) => {
      const heOpts = q.options.every((o) => /[\u0590-\u05FF]/.test(o));
      const correctWord = q.options[q.answer].toLowerCase().replace(/s$/, '');
      const item = set.itemIds.find((id) => correctWord.startsWith(id)) ?? set.itemIds[0];
      qs.push({
        id: `cf-${set.id}-${i}`,
        kind: 'choice',
        skill: 'confusables',
        itemId: `vocab:${item}`,
        mode: 'confusable',
        prompt: q.prompt ?? (heOpts ? 'מה הפירוש במשפט הזה?' : '{בחר|בחרי|בחרו} את המילה המתאימה.'),
        stem: q.stem || undefined,
        audio: q.audio ?? (q.stem && !q.stem.includes('___') && !q.stem.includes('=') ? q.stem.split(' → ')[0] : undefined),
        audioOnly: !!q.audio,
        options: q.options.map((o, j) => ({ id: `o${j}`, label: o, lang: heOpts ? 'he' : 'en', why: j === q.answer ? undefined : q.why })),
        correct: [`o${q.answer}`],
        explain: `${set.explainHe}`,
        helperWords: set.helperWords,
        layout: 'grid',
      });
    });
  });
  return qs;
}

/* --------------------- Reading secrets (phonics, optional) --------------------- */
export const PHONICS = [
  { pattern: 'ay', words: ['play', 'say', 'day'], soundHe: 'נשמע כמו "אֵיי"' },
  { pattern: 'ai', words: ['wait', 'train', 'rain'], soundHe: 'נשמע כמו "אֵיי"' },
  { pattern: 'ea', words: ['teach', 'read', 'meal'], soundHe: 'נשמע כמו "אִי" ארוכה' },
  { pattern: 'ee', words: ['sweet', 'tree', 'week'], soundHe: 'נשמע כמו "אִי" ארוכה' },
];

export const MINIMAL_PAIRS: [string, string][] = [
  ['it', 'eat'],
  ['ship', 'sheep'],
  ['sit', 'seat'],
];
