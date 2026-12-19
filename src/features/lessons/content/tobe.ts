import type { Lesson, QuizBlock } from '../model';

const BE = ['am', 'is', 'are'];

/** quiz: which verb fills the gap? */
function fill(stem: string, answer: 'am' | 'is' | 'are', why: string, extra: Partial<QuizBlock> = {}): QuizBlock {
  const wrong: Record<number, string> = {};
  BE.forEach((b, i) => {
    if (b === answer) return;
    wrong[i] =
      b === 'am'
        ? 'am מתאים רק ל-I.'
        : b === 'is'
          ? 'is מתאים לאחד: He, She או It.'
          : 'are מתאים ל-You, We ו-They.';
  });
  return {
    t: 'quiz',
    prompt: '{בחר|בחרי|בחרו} את המילה החסרה:',
    stem,
    options: BE,
    answer: BE.indexOf(answer),
    why,
    wrong,
    full: stem.replace('___', answer),
    ...extra,
  };
}

/** worked example for a sentence without an explicit pronoun */
function solve(stem: string, about: string, pronoun: string, be: 'am' | 'is' | 'are', he: string) {
  return {
    t: 'steps' as const,
    stem,
    verbs: true,
    steps: [
      { q: 'שלב 1: על מי מדברים?', a: about },
      { q: 'שלב 2: איזה כינוי גוף מתאים?', a: pronoun },
      { q: `שלב 3: איזה פועל מתאים ל-${pronoun}?`, a: be },
    ],
    result: stem.replace('___', be),
    resultHe: he,
  };
}

export const TOBE_LESSON: Lesson = {
  id: 'tobe',
  title: 'הפועל To Be מההתחלה',
  desc: 'המילה הקטנה שחסרה באמצע המשפט',
  art: 'track-grammar',
  practice: '/run/tobe?focus=aff',
  practiceLabel: 'תרגול משפטי חיוב',
  topic: '/grammar',
  screens: [
    {
      stage: 1,
      title: 'היום נלמד את am, is, are',
      blocks: [
        { t: 'art', name: 'track-grammar', size: 'lg' },
        { t: 'say', text: 'היום נגלה סוד קטן של האנגלית: מילה שאין לה מקום בעברית, אבל באנגלית בלעדיה המשפט שבור.', big: true },
        { t: 'say', text: 'בסוף השיעור {תדע|תדעי|תדעו} לבחור בין am, is ו-are בכל משפט.' },
      ],
    },
    {
      stage: 2,
      title: 'מה חסר באנגלית?',
      blocks: [
        { t: 'he', lines: ['אני שמחה.'] },
        { t: 'say', text: 'בעברית זה משפט שלם. אבל אם נתרגם מילה במילה:' },
        { t: 'fix', wrong: 'I happy.', right: 'I am happy.', why: 'באנגלית חסרה לנו מילה קטנה באמצע.' },
      ],
    },
    {
      stage: 2,
      title: 'המילה הקטנה שבאמצע',
      blocks: [
        { t: 'insert', words: ['I', 'happy.'], at: 1, word: 'am', he: 'אני {שמח|שמחה|שמח/ה}.', wrongFirst: true, verbs: true },
        { t: 'say', text: 'למילים am, is ו-are קוראים צורות של הפועל To Be, שפירושו "להיות".' },
        { t: 'say', text: 'משתמשים בהן, בין היתר, כדי לתאר איך מישהו מרגיש או מה הוא.' },
      ],
      more: [[{ t: 'insert', words: ['She', 'tired.'], at: 1, word: 'is', he: 'היא עייפה.', wrongFirst: true, verbs: true }]],
    },
    {
      stage: 3,
      title: 'קבוצה 1: I am',
      blocks: [
        { t: 'group', be: 'am', who: ['I'], text: 'רק המילה I מקבלת am.' },
        { t: 'art', name: 'kid-i-happy', size: 'sm' },
        { t: 'ens', verbs: true, rows: [
          { text: 'I am happy.', he: 'אני {שמח|שמחה|שמח/ה}.' },
          { text: 'I am tired.', he: 'אני {עייף|עייפה|עייף/ה}.' },
          { text: 'I am hungry.', he: 'אני {רעב|רעבה|רעב/ה}.' },
        ] },
        { t: 'tip', text: 'טיפ לזכירה: I מקבלת am. אין לה אף חבר אחר!' },
      ],
    },
    {
      stage: 3,
      title: 'קבוצה 2: He, She, It + is',
      blocks: [
        { t: 'group', be: 'is', who: ['He', 'She', 'It'], text: 'אחד (לא אני ולא אתה) מקבל is.' },
        { t: 'arts', items: [
          { name: 'kid-he-happy', caption: 'He' },
          { name: 'kid-she-tired', caption: 'She' },
          { name: 'lesson-ball-small', caption: 'It' },
        ] },
        { t: 'ens', verbs: true, rows: [
          { text: 'He is happy.', he: 'הוא שמח.' },
          { text: 'She is tired.', he: 'היא עייפה.' },
          { text: 'It is small.', he: 'זה קטן.' },
        ] },
        { t: 'tip', text: 'הוא, היא, זה – כל אחד מהם הוא אחד, ולכן is.' },
      ],
    },
    {
      stage: 3,
      title: 'קבוצה 3: You, We, They + are',
      blocks: [
        { t: 'group', be: 'are', who: ['You', 'We', 'They'], text: 'You, וגם כל קבוצה, מקבלים are.' },
        { t: 'arts', items: [
          { name: 'pron-you', caption: 'You' },
          { name: 'kid-we-happy', caption: 'We' },
          { name: 'kid-they-funny', caption: 'They' },
        ] },
        { t: 'ens', verbs: true, rows: [
          { text: 'You are ready.', he: 'אתה מוכן.' },
          { text: 'We are happy.', he: 'אנחנו שמחים.' },
          { text: 'They are funny.', he: 'הם מצחיקים.' },
        ] },
        { t: 'tip', text: 'You תמיד מקבל are – גם כשמדברים אל ילד אחד.' },
      ],
    },
    {
      stage: 3,
      title: 'שלוש הקבוצות יחד',
      blocks: [
        { t: 'group', be: 'am', who: ['I'] },
        { t: 'group', be: 'is', who: ['He', 'She', 'It'] },
        { t: 'group', be: 'are', who: ['You', 'We', 'They'] },
        { t: 'say', text: 'לכל פועל יש צבע וצורה משלו – כמו בשיעור הדקדוק.' },
      ],
    },
    {
      stage: 4,
      title: 'כשאין כינוי גוף במשפט',
      blocks: [
        { t: 'say', text: 'לפעמים במשפט אין He או They, אלא שם. אז קודם מחליפים את השם בכינוי גוף בראש, ורק אז בוחרים פועל.' },
        solve('The girls ___ happy.', 'על כמה ילדות.', 'They', 'are', 'הבנות שמחות.'),
      ],
    },
    {
      stage: 4,
      title: 'לומדים יחד: עוד דוגמאות',
      blocks: [solve('My dad ___ tall.', 'על אבא – גבר אחד.', 'He', 'is', 'אבא שלי גבוה.')],
      more: [
        [solve('The dog ___ hungry.', 'על כלב אחד – בעל חיים.', 'It', 'is', 'הכלב רעב.')],
        [solve('My friends ___ funny.', 'על כמה חברים.', 'They', 'are', 'החברים שלי מצחיקים.')],
        [solve('Noa and I ___ ready.', 'על נועה ועליי – אני בקבוצה.', 'We', 'are', 'נועה ואני מוכנות.')],
        [solve('The books ___ new.', 'על כמה ספרים.', 'They', 'are', 'הספרים חדשים.')],
        [solve('You and your sister ___ happy.', 'על אתה ואחותך – פונים אליכם.', 'You', 'are', 'אתה ואחותך שמחים.')],
      ],
    },
    {
      stage: 5,
      title: 'ננסה ביחד',
      blocks: [fill('He ___ hungry.', 'is', 'He הוא אחד – לכן is.', { hint: 'באיזו קבוצה נמצא He?' })],
      more: [[fill('We ___ tired.', 'are', 'We היא קבוצה – לכן are.', { hint: 'We – אני ועוד מישהו. כמה אנשים?' })]],
    },
    {
      stage: 5,
      title: 'ננסה ביחד',
      blocks: [
        fill('The cat ___ small.', 'is', 'The cat = It, ו-It מקבל is.', {
          hint: 'קודם {החלף|החליפי|החליפו} את the cat בכינוי גוף.',
          extra: { t: 'swap', from: 'The cat is small.', word: 'The cat', by: 'It', verbs: true },
        }),
      ],
    },
    {
      stage: 5,
      title: 'ננסה ביחד',
      blocks: [fill('I ___ ready.', 'am', 'I תמיד מקבלת am.', { hint: 'ל-I יש פועל אחד בלבד.' })],
    },
    {
      stage: 6,
      title: 'עכשיו לבד',
      blocks: [fill('They ___ funny.', 'are', 'They מקבל are.'), fill('My mom ___ kind.', 'is', 'My mom = She, לכן is.')],
    },
    {
      stage: 6,
      title: 'עכשיו לבד',
      blocks: [fill('Dan and Tom ___ cold.', 'are', 'Dan and Tom = They, לכן are.'), fill('You ___ smart.', 'are', 'You תמיד מקבל are.')],
    },
    {
      stage: 7,
      title: 'סיכום',
      blocks: [
        { t: 'group', be: 'am', who: ['I'] },
        { t: 'group', be: 'is', who: ['He', 'She', 'It'] },
        { t: 'group', be: 'are', who: ['You', 'We', 'They'] },
        { t: 'tip', text: 'יש שם במקום כינוי גוף? קודם {החלף|החליפי|החליפו} אותו בראש: The girls → They → are.' },
      ],
    },
  ],
};
