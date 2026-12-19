import type { VocabWord } from '../../../types';
import { CHAPTERS, VOCABULARY } from '../../../data/vocabulary';
import type { Block, Lesson, QuizBlock, Screen } from '../model';

/**
 * Vocabulary lessons: the existing 47 words (unchanged), taught in small
 * groups of 5–6 words. Nothing here changes the word list, the translations
 * or the pages.
 */

/** short usage notes for words whose list entry has no tip (lesson only) */
export const USAGE_NOTES: Record<string, string> = {
  also: 'also = גם. ב-I also like sports, המילה also מוסיפה עוד דבר שאני אוהב{|ת|/ת}, בנוסף למוזיקה. היא באה לפני הפועל (like).',
  far: 'far = רחוק. far from = רחוק מ... למשל: My school is far from my home.',
  about: 'about = על, אודות. a song about Israel = שיר על ישראל.',
  other: 'other = אחר. the other girl = הילדה האחרת.',
  special: 'special = מיוחד – משהו שלא דומה לכל השאר.',
  age: 'age = גיל. כששואלים על הגיל אומרים: How old are you?',
  soon: 'soon = בקרוב – עוד מעט, לא עכשיו.',
  date: 'date = תאריך. What is the date today? = מה התאריך היום?',
  give: 'give = לתת. I give you a gift. = אני נותן{|ת|/ת} לך מתנה.',
  outside: 'outside = בחוץ. ההפך: inside = בפנים.',
  ready: 'ready = מוכן, מוכנה. Are you ready? = {אתה מוכן|את מוכנה|אתם מוכנים}?',
  piano: 'בנגינה אומרים play the piano – עם המילה the.',
  guitar: 'בנגינה אומרים play the guitar – עם המילה the.',
};

/** pairs of words that get mixed up (taught in the group of their first word) */
const MIX: { words: string[]; title: string; blocks: Block[] }[] = [
  {
    words: ['kick', 'throw'],
    title: 'Throw או Kick?',
    blocks: [
      { t: 'arts', items: [
        { name: 'throw', caption: 'זורקים ביד', en: 'throw' },
        { name: 'kick', caption: 'בועטים ברגל', en: 'kick' },
      ] },
      { t: 'ens', rows: [{ text: 'I throw the ball.', he: 'אני זורק{|ת|/ת} את הכדור.', mark: ['throw'] }, { text: 'I kick the ball.', he: 'אני בועט{|ת|/ת} בכדור.', mark: ['kick'] }] },
      { t: 'tip', text: 'throw = ביד. kick = ברגל.' },
    ],
  },
  {
    words: ['play'],
    title: 'Play: לנגן או לשחק?',
    blocks: [
      { t: 'arts', items: [
        { name: 'piano', caption: 'לנגן', en: 'play the piano' },
        { name: 'goal', caption: 'לשחק', en: 'play football' },
      ] },
      { t: 'ens', rows: [{ text: 'I play the piano.', he: 'אני מנגן{|ת|/ת} בפסנתר.', mark: ['play'] }, { text: 'I play football.', he: 'אני משחק{|ת|/ת} כדורגל.', mark: ['play'] }] },
      { t: 'tip', text: 'play + כלי נגינה = לנגן. play + משחק או ספורט = לשחק. מה שבא אחרי play קובע!' },
    ],
  },
  {
    words: ['study', 'teach'],
    title: 'Teach או Study?',
    blocks: [
      { t: 'arts', items: [
        { name: 'classroom', caption: 'המורה מלמדת', en: 'teach' },
        { name: 'student', caption: 'התלמיד לומד', en: 'study' },
      ] },
      { t: 'ens', rows: [{ text: 'Teachers teach.', he: 'המורים מלמדים.', mark: ['teach'] }, { text: 'Students study.', he: 'התלמידים לומדים.', mark: ['study'] }] },
      { t: 'tip', text: 'teach = ללמד מישהו אחר (כמו teacher). study = ללמוד בעצמי (כמו student).' },
    ],
  },
  {
    words: ['their', 'her'],
    title: 'Her או Their?',
    blocks: [
      { t: 'arts', items: [
        { name: 'pron-she', caption: 'של בת אחת', en: 'her' },
        { name: 'pron-they', caption: 'של כמה', en: 'their' },
      ] },
      { t: 'ens', rows: [{ text: 'This is her book.', he: 'זה הספר שלה.', mark: ['her'] }, { text: 'This is their classroom.', he: 'זאת הכיתה שלהם.', mark: ['their'] }] },
      { t: 'tip', text: 'her = שלה (אחת). their = שלהם, שלהן (כמה).' },
    ],
  },
  {
    words: ['like'],
    title: 'Like: כמו או לאהוב?',
    blocks: [
      { t: 'ens', rows: [{ text: 'My flat is like your flat.', he: 'הדירה שלי כמו הדירה שלך.', mark: ['like'] }, { text: 'I like candy.', he: 'אני {אוהב|אוהבת|אוהב/ת} ממתקים.', mark: ['like'] }] },
      { t: 'tip', text: 'בפרק שלנו like = כמו. אחרי I, You, We, They – like יכול להיות גם "לאהוב". {בדוק|בדקי|בדקו} מה מתאים במשפט.' },
    ],
  },
];

const PAGE_PRACTICE = (page: number) => `/run/vocab?pages=${page}`;

function groupsOf(words: VocabWord[]): VocabWord[][] {
  // 11 → 6 + 5, 12 → 6 + 6
  const half = Math.ceil(words.length / 2);
  return [words.slice(0, half), words.slice(half)];
}

/** quiz: what does the word mean? (options from the same group) */
function meaningQuiz(w: VocabWord, group: VocabWord[], i: number, hint?: string): QuizBlock {
  const others = group.filter((x) => x.id !== w.id);
  const opts = [w, others[i % others.length], others[(i + 1) % others.length]];
  const order = [(i % 3), ((i + 1) % 3), ((i + 2) % 3)].map((k) => opts[k]);
  return {
    t: 'quiz',
    prompt: 'מה הפירוש?',
    stem: w.en,
    audio: w.en,
    options: order.map((x) => x.he),
    answer: order.indexOf(w),
    hint,
    why: `${w.en} = ${w.he}.`,
    wrong: Object.fromEntries(order.map((x, k) => [k, `${x.he} = ${x.en}.`]).filter(([k]) => k !== order.indexOf(w))),
  };
}

/** quiz: which word completes the sentence? (from the word's own cloze) */
function clozeQuiz(w: VocabWord, hint?: string): QuizBlock | null {
  const c = w.clozes[0];
  if (!c || !c.options.includes(w.en)) return null;
  const others = c.options.filter((o) => o !== w.en).slice(0, 2);
  const k = w.en.length % 3;
  const options = [...others.slice(0, k), w.en, ...others.slice(k)];
  return {
    t: 'quiz',
    prompt: 'איזו מילה חסרה?',
    stem: c.sentence,
    options,
    answer: options.indexOf(w.en),
    hint,
    why: c.he,
    full: c.sentence.replace('___', w.en),
  };
}

function wordScreen(w: VocabWord): Screen {
  const second = w.examples[1];
  return {
    stage: 3,
    title: w.en,
    blocks: [{ t: 'word', id: w.id }],
    more: [[{ t: 'en', text: second.en, he: second.he, mark: [w.en] }]],
  };
}

function groupLesson(page: number, part: number, words: VocabWord[], total: number): Lesson {
  const ch = CHAPTERS.find((c) => c.page === page)!;
  const id = `vocab-${page}-${part}`;
  const first = words[0];
  const mixes = MIX.filter((m) => words.some((w) => w.id === m.words[0]));
  const clozeFirst = clozeQuiz(first);
  const screens: Screen[] = [
    {
      stage: 1,
      title: `${words.length} מילים חדשות`,
      blocks: [
        { t: 'art', name: ch.icon, size: 'md' },
        { t: 'say', text: `עמוד ${page} · ${ch.titleHe} (${ch.title}) · קבוצה ${part} מתוך ${total}`, big: true },
        { t: 'chips', words: words.map((w) => w.en) },
        { t: 'say', text: 'בסוף השיעור {תכיר|תכירי|תכירו} את המילים האלה: {תשמע|תשמעי|תשמעו} איך אומרים אותן, {תדע|תדעי|תדעו} מה הן אומרות ו{תראה|תראי|תראו} אותן במשפט.' },
      ],
    },
    {
      stage: 2,
      title: 'איך לומדים מילה חדשה?',
      blocks: [
        { t: 'say', text: 'מילה חדשה זוכרים טוב יותר כשפוגשים אותה בכמה דרכים:' },
        {
          t: 'table',
          rows: [
            ['1. רואים', 'תמונה או מצב'],
            ['2. שומעים', 'איך אומרים'],
            ['3. מבינים', 'מה הפירוש בעברית'],
            ['4. משתמשים', 'במשפט קצר'],
          ],
        },
        { t: 'tip', text: 'כדאי לומר כל מילה בקול אחרי שמקשיבים לה.' },
      ],
    },
    ...words.map(wordScreen),
    ...mixes.map((m): Screen => ({ stage: 4, title: m.title, blocks: m.blocks })),
  ];
  if (clozeFirst) {
    screens.push({
      stage: 4,
      title: 'לומדים יחד: איזו מילה חסרה?',
      blocks: [
        {
          t: 'steps',
          stem: first.clozes[0].sentence,
          steps: [
            { q: 'מה אומר המשפט?', a: first.clozes[0].he },
            { q: 'איזו מילה חסרה בעברית?', a: first.he },
            { q: 'ובאנגלית?', a: first.en },
          ],
          result: first.clozes[0].sentence.replace('___', first.en),
        },
      ],
    });
  }
  const guided = [meaningQuiz(words[1], words, 1, 'אפשר ללחוץ על הרמקול ולהקשיב שוב.')];
  const clozeG = words
    .slice(2)
    .map((w) => clozeQuiz(w, '{קרא|קראי|קראו} את התרגום בעברית: איזו מילה חסרה בו?'))
    .find((q): q is QuizBlock => !!q);
  screens.push({ stage: 5, title: 'ננסה ביחד', blocks: guided });
  if (clozeG) screens.push({ stage: 5, title: 'ננסה ביחד', blocks: [clozeG] });
  const solo = words.slice(2).map((w, i) => meaningQuiz(w, words, i + 2));
  screens.push({ stage: 6, title: 'עכשיו לבד', blocks: solo.slice(0, 2) });
  if (solo.length > 2) screens.push({ stage: 6, title: 'עכשיו לבד', blocks: solo.slice(2, 4) });
  screens.push({
    stage: 7,
    title: 'סיכום',
    blocks: [
      { t: 'table', head: ['English', 'עברית'], rows: words.map((w) => [w.en, w.he] as [string, string]), en: 0 },
      { t: 'tip', text: 'טיפ לזכירה: {אמור|אמרי|אמרו} כל מילה בקול, וחשבו על משפט קטן משלכם.' },
    ],
  });
  return {
    id,
    title: `אוצר מילים · עמוד ${page} · קבוצה ${part}`,
    desc: words.map((w) => w.en).join(' · '),
    art: ch.icon,
    practice: PAGE_PRACTICE(page),
    practiceLabel: `תרגול עמוד ${page}`,
    topic: '/vocab',
    screens,
  };
}

export const VOCAB_LESSONS: Lesson[] = CHAPTERS.flatMap((ch) => {
  const words = VOCABULARY.filter((w) => w.page === ch.page);
  const groups = groupsOf(words);
  return groups.map((g, i) => groupLesson(ch.page, i + 1, g, groups.length));
});
