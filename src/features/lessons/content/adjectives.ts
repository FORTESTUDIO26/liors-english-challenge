import type { Lesson } from '../model';

export const ADJECTIVES_LESSON: Lesson = {
  id: 'adjectives',
  title: 'מילות תיאור מההתחלה',
  desc: 'מילים שמספרות איך משהו נראה או איך מישהו מרגיש',
  art: 'kid-she-happy',
  practice: '/run/writing?level=1',
  practiceLabel: 'תרגול משפטי תיאור',
  topic: '/writing',
  screens: [
    {
      stage: 1,
      title: 'היום נלמד מילות תיאור',
      blocks: [
        { t: 'arts', items: [
          { name: 'kid-she-happy', caption: 'שמחה', en: 'happy' },
          { name: 'kid-he-tired', caption: 'עייף', en: 'tired' },
          { name: 'lesson-ball-big', caption: 'גדול', en: 'big' },
        ] },
        { t: 'say', text: 'היום נכיר מילים שעוזרות לנו לתאר: איך מישהו מרגיש, ואיך משהו נראה.', big: true },
        { t: 'say', text: 'בסוף השיעור {תכיר|תכירי|תכירו} את מילות התיאור, {תשמע|תשמעי|תשמעו} אותן ו{תדע|תדעי|תדעו} להשתמש בהן במשפט.' },
      ],
    },
    {
      stage: 2,
      title: 'מה זו מילת תיאור?',
      blocks: [
        { t: 'art', name: 'lesson-ball', size: 'md' },
        { t: 'say', text: 'אם אני אומר{|ת|/ת} "יש כאן כדור", אנחנו יודעים שיש כדור.' },
        { t: 'say', text: 'אבל האם הוא גדול או קטן? האם הוא אדום או כחול? לא יודעים!' },
      ],
    },
    {
      stage: 2,
      title: 'מילים שמתארות',
      blocks: [
        { t: 'arts', items: [
          { name: 'lesson-ball-big', caption: 'גדול', en: 'big' },
          { name: 'lesson-ball-small', caption: 'קטן', en: 'small' },
        ] },
        { t: 'arts', items: [
          { name: 'lesson-ball-red', caption: 'אדום', en: 'red' },
          { name: 'lesson-ball-blue', caption: 'כחול', en: 'blue' },
        ] },
        { t: 'tip', text: 'המילים שעוזרות לנו לדעת איך משהו נראה, איך מישהו מרגיש או איזו תכונה יש לו – נקראות מילות תיאור.' },
      ],
    },
    {
      stage: 3,
      title: 'איך מרגישים? (1)',
      blocks: [
        { t: 'say', text: '{לחץ|לחצי|לחצו} על הרמקול כדי לשמוע את המילה ואת המשפט.' },
        { t: 'adj', words: ['happy', 'sad', 'tired'] },
      ],
    },
    {
      stage: 3,
      title: 'איך מרגישים? (2)',
      blocks: [{ t: 'adj', words: ['hungry', 'angry', 'cold'] }],
      more: [[{ t: 'adj', words: ['thirsty', 'wet', 'funny'] }]],
    },
    {
      stage: 3,
      title: 'הפכים',
      blocks: [
        { t: 'say', text: 'הרבה מילות תיאור באות בזוגות של הפכים:' },
        { t: 'opp', rows: [
          { a: 'happy', b: 'sad', artA: 'kid-she-happy', artB: 'kid-she-sad' },
          { a: 'big', b: 'small', artA: 'lesson-ball-big', artB: 'lesson-ball-small' },
          { a: 'tall', b: 'short', artA: 'lesson-tall', artB: 'lesson-short' },
        ] },
      ],
      more: [
        [
          { t: 'opp', rows: [
            { a: 'fast', b: 'slow', artA: 'lesson-fast', artB: 'lesson-slow' },
            { a: 'strong', b: 'weak', artA: 'lesson-strong', artB: 'lesson-weak' },
          ] },
        ],
      ],
    },
    {
      stage: 3,
      title: 'כל מילות התיאור',
      blocks: [
        { t: 'say', text: 'אלה כל מילות התיאור שיש באפליקציה. {לחץ|לחצי|לחצו} על הרמקול כדי לשמוע.' },
        { t: 'adj', words: 'all' },
      ],
    },
    {
      stage: 4,
      title: 'סוד: המילה לא משתנה!',
      blocks: [
        { t: 'say', text: 'בעברית אומרים שמח, שמחה, שמחים. באנגלית מילת התיאור נשארת אותו הדבר – בזכר, בנקבה, ביחיד וברבים.' },
        { t: 'ens', verbs: true, rows: [
          { text: 'He is happy.', he: 'הוא שמח.', mark: ['happy'] },
          { text: 'She is happy.', he: 'היא שמחה.', mark: ['happy'] },
          { text: 'They are happy.', he: 'הם שמחים.', mark: ['happy'] },
        ] },
        { t: 'tip', text: 'באנגלית לא מוסיפים s למילת תיאור: They are happy (ולא happys).' },
      ],
      more: [
        [
          { t: 'ens', verbs: true, rows: [
            { text: 'I am tired.', he: 'אני {עייף|עייפה|עייף/ה}.', mark: ['tired'] },
            { text: 'We are tired.', he: 'אנחנו עייפים.', mark: ['tired'] },
            { text: 'The girls are tired.', he: 'הבנות עייפות.', mark: ['tired'] },
          ] },
        ],
      ],
    },
    {
      stage: 5,
      title: 'ננסה ביחד',
      blocks: [
        { t: 'quiz', prompt: 'מה המילה באנגלית?', art: 'kid-he-hungry', stemHe: 'רעב', options: ['hungry', 'happy', 'angry'], answer: 0, hint: 'הילד בתמונה רוצה לאכול.', why: 'hungry = רעב.', wrong: { 1: 'happy = שמח.', 2: 'angry = כועס.' } },
      ],
      more: [
        [{ t: 'quiz', prompt: 'מה ההפך של big?', options: ['tall', 'small', 'fast'], answer: 1, hint: 'big = גדול. מה ההפך של גדול?', why: 'big = גדול, small = קטן.', wrong: { 0: 'tall = גבוה.', 2: 'fast = מהיר.' } }],
      ],
    },
    {
      stage: 5,
      title: 'ננסה ביחד',
      blocks: [
        { t: 'quiz', prompt: '{בחר|בחרי|בחרו} את המשפט הנכון:', stemHe: 'הבנות שמחות.', options: ['The girls are happys.', 'The girls are happy.'], answer: 1, hint: 'האם מילת התיאור משתנה ברבים?', why: 'מילת התיאור לא משתנה: happy.', wrong: { 0: 'באנגלית לא מוסיפים s למילת תיאור.' } },
      ],
    },
    {
      stage: 6,
      title: 'עכשיו לבד',
      blocks: [
        { t: 'quiz', prompt: 'מה הפירוש?', stem: 'tired', options: ['עצוב', 'עייף', 'קר'], answer: 1, why: 'tired = עייף.', wrong: { 0: 'עצוב = sad.', 2: 'קר = cold.' } },
        { t: 'quiz', prompt: 'מה ההפך של fast?', options: ['slow', 'short', 'weak'], answer: 0, why: 'fast = מהיר, slow = איטי.', wrong: { 1: 'short הוא ההפך של tall.', 2: 'weak הוא ההפך של strong.' } },
        { t: 'quiz', prompt: 'מה המילה באנגלית?', art: 'kid-she-cold', stemHe: 'קרה', options: ['wet', 'cold', 'sad'], answer: 1, why: 'cold = קר, קרה.', wrong: { 0: 'wet = רטוב.', 2: 'sad = עצוב.' } },
      ],
    },
    {
      stage: 7,
      title: 'סיכום',
      blocks: [
        { t: 'say', text: 'מילת תיאור מספרת איך מישהו מרגיש או איך משהו נראה.' },
        { t: 'table', rows: [['happy', 'sad'], ['big', 'small'], ['tall', 'short'], ['fast', 'slow'], ['strong', 'weak']], en: 'both', head: ['מילה', 'ההפך'] },
        { t: 'tip', text: 'טיפ לזכירה: באנגלית מילת התיאור לא משתנה – happy לכולם!' },
      ],
    },
  ],
};
