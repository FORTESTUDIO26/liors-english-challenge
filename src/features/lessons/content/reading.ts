import type { Block, Lesson } from '../model';

/** demo texts written for the lesson only (the app's reading passages are not changed) */
export const EMMA = ['My name is Emma.', 'I am ten years old.', 'I live in Israel.', 'My favorite hobby is music.', 'I play the piano every Friday.'];
export const FRIENDS = [
  'Tom and Dana are friends.',
  'They are eleven years old.',
  'They live in Haifa.',
  'Tom has a puppy. It is a small, young dog.',
  'Dana likes music. She plays the guitar on Sunday.',
];

const EMMA_HE = ['קוראים לי אמה.', 'אני בת עשר.', 'אני גרה בישראל.', 'התחביב האהוב עליי הוא מוזיקה.', 'אני מנגנת בפסנתר בכל יום שישי.'];

function emma(markLine?: number, mark?: string[]): Block {
  return { t: 'text', title: 'Emma', lines: EMMA, markLine, mark, he: EMMA_HE };
}

function friends(markLine?: number, mark?: string[]): Block {
  return { t: 'text', title: 'Tom and Dana', lines: FRIENDS, markLine, mark };
}

export const READING_LESSON: Lesson = {
  id: 'reading',
  title: 'איך קוראים ומבינים טקסט',
  desc: 'דרך עבודה קבועה: מילות שאלה, מילות מפתח ומציאת התשובה',
  art: 'track-reading',
  practice: '/reading',
  practiceLabel: 'לקטעי הקריאה',
  topic: '/reading',
  screens: [
    {
      stage: 1,
      title: 'היום נלמד לקרוא חכם',
      blocks: [
        { t: 'art', name: 'track-reading', size: 'lg' },
        { t: 'say', text: 'היום נלמד דרך עבודה שעוזרת לענות על שאלות על טקסט באנגלית – גם כשלא מבינים כל מילה.', big: true },
        { t: 'say', text: 'בסוף השיעור {תדע|תדעי|תדעו} לזהות מה השאלה מחפשת, ו{תמצא|תמצאי|תמצאו} את התשובה בטקסט.' },
      ],
    },
    {
      stage: 2,
      title: 'לא צריך להבין כל מילה',
      blocks: [
        { t: 'say', text: 'לא חייבים להבין את כל המילים בטקסט כדי להצליח לענות על שאלות.', big: true },
        { t: 'say', text: 'כמו בלש: לא קוראים את כל העיר, מחפשים רק את הרמז שצריך.' },
        { t: 'tip', text: 'מילה לא מוכרת? לא נבהלים. {ממשיך|ממשיכה|ממשיכים} לקרוא – לפעמים המשפט הבא מסביר אותה.' },
      ],
    },
    {
      stage: 2,
      title: 'דרך העבודה: 8 צעדים',
      blocks: [
        {
          t: 'table',
          rows: [
            ['1', 'מסתכלים על הכותרת והתמונה.'],
            ['2', 'מנסים להבין במה הקטע עוסק.'],
            ['3', 'קוראים את השאלה.'],
            ['4', 'מזהים את מילת השאלה (Who? Where?).'],
            ['5', 'מחפשים מילות מפתח בשאלה.'],
            ['6', 'חוזרים לטקסט ומוצאים את המילים האלה.'],
            ['7', 'קוראים את כל המשפט.'],
            ['8', 'בודקים שהתשובה מתאימה לשאלה.'],
          ],
        },
      ],
    },
    {
      stage: 3,
      title: 'מילות שאלה (1)',
      blocks: [
        { t: 'say', text: 'המילה הראשונה בשאלה אומרת לנו מה לחפש:' },
        {
          t: 'qwords',
          rows: [
            { en: 'Who', he: 'מי', look: 'מחפשים אדם.' },
            { en: 'What', he: 'מה', look: 'מחפשים דבר או פעולה.' },
            { en: 'Where', he: 'איפה', look: 'מחפשים מקום.' },
            { en: 'When', he: 'מתי', look: 'מחפשים זמן: יום, שעה, חודש.' },
            { en: 'Why', he: 'למה', look: 'מחפשים סיבה (לפעמים אחרי because).' },
          ],
        },
      ],
    },
    {
      stage: 3,
      title: 'מילות שאלה (2)',
      blocks: [
        {
          t: 'qwords',
          rows: [
            { en: 'How', he: 'איך', look: 'מחפשים דרך או הרגשה.' },
            { en: 'How many', he: 'כמה', look: 'מחפשים כמות – מספר.' },
            { en: 'How old', he: 'בן כמה / בת כמה', look: 'מחפשים גיל.' },
            { en: 'What color', he: 'איזה צבע', look: 'מחפשים צבע.' },
          ],
        },
        { t: 'tip', text: 'How לבד = איך. How many = כמה. How old = בן/בת כמה. {שים|שימי|שימו} לב למילה שאחרי How!' },
      ],
    },
    {
      stage: 4,
      title: 'לומדים יחד: Where?',
      blocks: [
        emma(2, ['live']),
        { t: 'en', text: 'Where does Emma live?', mark: ['Where', 'live'] },
        {
          t: 'steps',
          steps: [
            { q: 'מה מילת השאלה?', a: 'Where = איפה. אנחנו מחפשים מקום.' },
            { q: 'מה מילת המפתח?', a: 'live – היא מופיעה גם בשאלה וגם בטקסט.' },
            { q: 'מה כתוב במשפט?', a: 'I live in Israel.' },
          ],
          result: 'Israel.',
        },
      ],
    },
    {
      stage: 4,
      title: 'לומדים יחד: How old?',
      blocks: [
        emma(1, ['years old']),
        { t: 'en', text: 'How old is Emma?', mark: ['How old'] },
        {
          t: 'steps',
          steps: [
            { q: 'מה מילת השאלה?', a: 'How old = בת כמה. מחפשים גיל – מספר.' },
            { q: 'איפה יש מספר עם old?', a: 'I am ten years old.' },
          ],
          result: 'She is ten.',
          resultHe: 'היא בת עשר.',
        },
      ],
      more: [
        [
          emma(3, ['hobby']),
          { t: 'en', text: 'What is Emma\'s hobby?', mark: ['What', 'hobby'] },
          {
            t: 'steps',
            steps: [
              { q: 'מה מילת השאלה?', a: 'What = מה. מחפשים דבר.' },
              { q: 'מה מילת המפתח?', a: 'hobby – תחביב.' },
              { q: 'מה כתוב במשפט?', a: 'My favorite hobby is music.' },
            ],
            result: 'Music.',
          },
        ],
      ],
    },
    {
      stage: 4,
      title: 'לומדים יחד: When? ו-Who?',
      blocks: [
        emma(4, ['piano', 'every Friday']),
        { t: 'en', text: 'When does Emma play the piano?', mark: ['When', 'piano'] },
        {
          t: 'steps',
          steps: [
            { q: 'מה מילת השאלה?', a: 'When = מתי. מחפשים זמן.' },
            { q: 'מה מילת המפתח?', a: 'piano.' },
            { q: 'איזה זמן כתוב במשפט?', a: 'every Friday – בכל יום שישי.' },
          ],
          result: 'Every Friday.',
        },
        { t: 'en', text: 'Who plays the piano?', mark: ['Who'] },
        { t: 'steps', steps: [{ q: 'Who = מי. מחפשים אדם. מי מדבר בטקסט?', a: 'Emma – היא אומרת "My name is Emma".' }], result: 'Emma.' },
      ],
    },
    {
      stage: 4,
      title: 'נכון או לא נכון? (True / False)',
      blocks: [
        emma(1),
        { t: 'en', text: 'Emma is twelve years old.', mark: ['twelve'] },
        {
          t: 'steps',
          steps: [
            { q: 'מוצאים בטקסט את המשפט הדומה.', a: 'I am ten years old.' },
            { q: 'משווים פרט אחרי פרט.', a: 'בטקסט: ten (10). במשפט: twelve (12).' },
            { q: 'פרט אחד שונה?', a: 'אז המשפט לא נכון.' },
          ],
          result: 'False',
          resultHe: 'לא נכון',
        },
        { t: 'tip', text: 'משפט יכול להיראות כמעט זהה לטקסט, אבל עם פרט אחד אחר (מספר, יום, שם). זה עדיין False!' },
      ],
      more: [
        [
          emma(4, ['Friday']),
          { t: 'en', text: 'Emma plays the piano every Sunday.', mark: ['Sunday'] },
          { t: 'steps', steps: [{ q: 'מה כתוב בטקסט?', a: 'every Friday.' }, { q: 'מה כתוב במשפט?', a: 'every Sunday – יום אחר.' }], result: 'False', resultHe: 'לא נכון' },
        ],
      ],
    },
    {
      stage: 4,
      title: 'למי מתכוונים He, She, They?',
      blocks: [
        friends(4, ['Dana', 'She']),
        { t: 'say', text: 'כשבטקסט כתוב She, חוזרים למשפט שלפני: על איזו בת דיברו שם?' },
        { t: 'steps', steps: [{ q: 'במשפט שלפני כתוב:', a: 'Dana likes music.' }, { q: 'אז She =', a: 'Dana.' }], result: 'She = Dana' },
        { t: 'steps', steps: [{ q: 'They are eleven years old. מי זה They?', a: 'המשפט הראשון: Tom and Dana.' }], result: 'They = Tom and Dana' },
      ],
    },
    {
      stage: 4,
      title: 'מילה לא מוכרת? ההקשר עוזר',
      blocks: [
        friends(3, ['puppy', 'small, young dog']),
        { t: 'say', text: 'לא מכירים את המילה puppy? {קרא|קראי|קראו} את המשפט שאחריה:' },
        { t: 'steps', steps: [{ q: 'מה כתוב אחרי puppy?', a: 'It is a small, young dog – כלב קטן וצעיר.' }, { q: 'אז מה זה puppy?', a: 'גור כלבים, כלבלב.' }], result: 'puppy = כלבלב' },
      ],
    },
    {
      stage: 5,
      title: 'ננסה ביחד',
      blocks: [
        friends(),
        { t: 'quiz', prompt: '{ענה|עני|ענו} על השאלה:', stem: 'Where do Tom and Dana live?', options: ['In Israel.', 'In Haifa.', 'On Sunday.'], answer: 1, hint: 'Where = מקום. {חפש|חפשי|חפשו} בטקסט את המילה live.', why: 'They live in Haifa.', wrong: { 0: 'Israel מופיע בטקסט של Emma, לא כאן.', 2: 'Sunday הוא זמן, ו-Where מחפש מקום.' } },
      ],
    },
    {
      stage: 5,
      title: 'ננסה ביחד',
      blocks: [
        friends(),
        { t: 'quiz', prompt: 'נכון או לא נכון?', stem: 'Dana plays the piano.', options: ['True', 'False'], answer: 1, hint: '{מצא|מצאי|מצאו} את המשפט על Dana {והשווה|והשווי|והשוו} את כלי הנגינה.', why: 'Dana plays the guitar – לא piano.', wrong: { 0: '{בדוק|בדקי|בדקו} שוב: איזה כלי כתוב בטקסט?' } },
      ],
    },
    {
      stage: 6,
      title: 'עכשיו לבד',
      blocks: [
        friends(),
        { t: 'quiz', prompt: '{ענה|עני|ענו} על השאלה:', stem: 'How old are Tom and Dana?', options: ['Ten.', 'Eleven.', 'Twelve.'], answer: 1, why: 'They are eleven years old.', wrong: { 0: 'ten הוא הגיל של Emma.', 2: 'twelve לא כתוב בטקסט.' } },
        { t: 'quiz', prompt: '{ענה|עני|ענו} על השאלה:', stem: 'When does Dana play the guitar?', options: ['On Friday.', 'Every day.', 'On Sunday.'], answer: 2, why: 'She plays the guitar on Sunday.', wrong: { 0: 'Friday הוא היום של Emma.', 1: 'לא כתוב every day.' } },
      ],
    },
    {
      stage: 6,
      title: 'עכשיו לבד',
      blocks: [
        friends(),
        { t: 'quiz', prompt: 'בשורה 4 כתוב It. למה הכוונה?', stem: 'Tom has a puppy. It is a small, young dog.', options: ['Tom', 'the puppy', 'Dana'], answer: 1, why: 'It = חפץ או חיה. כאן – הכלבלב.', wrong: { 0: 'Tom הוא אדם – עליו אומרים He.', 2: 'Dana היא בת – עליה אומרים She.' } },
      ],
    },
    {
      stage: 7,
      title: 'סיכום',
      blocks: [
        { t: 'table', rows: [['1', 'מילת שאלה: מה מחפשים?'], ['2', 'מילת מפתח: מוצאים אותה בטקסט.'], ['3', 'קוראים את כל המשפט.'], ['4', 'בודקים שהתשובה עונה על השאלה.']] },
        { t: 'tip', text: 'טיפ לזכירה: Who = אדם, Where = מקום, When = זמן, How many = מספר.' },
      ],
    },
  ],
};
