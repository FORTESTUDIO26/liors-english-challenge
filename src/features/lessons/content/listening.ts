import type { Lesson } from '../model';

export const LISTENING_LESSON: Lesson = {
  id: 'listening',
  title: 'איך מקשיבים ומבינים',
  desc: 'למה להקשיב, מה לחפש בכל השמעה, ואיך לא ליפול במלכודות',
  art: 'track-listening',
  practice: '/listening',
  practiceLabel: 'לקטעי ההאזנה',
  topic: '/listening',
  screens: [
    {
      stage: 1,
      title: 'היום נלמד להקשיב חכם',
      blocks: [
        { t: 'art', name: 'track-listening', size: 'lg' },
        { t: 'say', text: 'היום נלמד איך להתכונן להאזנה, ולמה להקשיב בכל פעם.', big: true },
        { t: 'say', text: 'בסוף השיעור {תדע|תדעי|תדעו} לשלוף מהשמע את הפרט שהשאלה מבקשת – גם כשלא מבינים כל מילה.' },
      ],
    },
    {
      stage: 2,
      title: 'לא צריך לתרגם כל מילה',
      blocks: [
        { t: 'say', text: 'לא צריך לתרגם כל מילה ששומעים. צריך לדעת לאיזה מידע להקשיב.', big: true },
        { t: 'say', text: 'כמו כשמחכים בתחנה לאוטובוס מספר 5: לא מסתכלים על כל אוטובוס, רק מחפשים את המספר 5.' },
      ],
    },
    {
      stage: 2,
      title: 'שלושה שלבים',
      blocks: [
        { t: 'table', head: ['מתי', 'מה עושים'], rows: [
          ['לפני ההאזנה', 'מסתכלים על התמונות, קוראים את השאלות ובודקים איזה מידע צריך.'],
          ['האזנה ראשונה', 'מי מדבר? על מה מדברים? איפה זה קורה?'],
          ['האזנה שנייה', 'פרטים: מספרים, צבעים, ימים, ומילות שלילה כמו not ו-don\'t.'],
        ] },
        { t: 'tip', text: 'בקטעי ההאזנה באפליקציה אפשר לשמוע שוב, וגם להאט.' },
      ],
    },
    {
      stage: 3,
      title: 'מקשיבים לצבע',
      blocks: [
        { t: 'art', name: 'balloons', size: 'sm' },
        { t: 'say', text: 'עכשיו {הקשב|הקשיבי|הקשיבו} רק לצבע. את שאר המילים אפשר לא להבין.' },
        { t: 'listen', text: 'I want twenty blue balloons.', focus: 'איזה צבע?', options: ['red', 'blue', 'green'], answer: 1, why: 'שמענו blue – כחול.', hideText: true },
      ],
    },
    {
      stage: 3,
      title: 'אותו משפט – עכשיו לכמות',
      blocks: [
        { t: 'say', text: '{הקשב|הקשיבי|הקשיבו} שוב לאותו משפט. הפעם רק לכמות:' },
        { t: 'listen', text: 'I want twenty blue balloons.', focus: 'כמה בלונים?', options: ['12', '20', '30'], answer: 1, why: 'שמענו twenty – עשרים.', hideText: true },
        { t: 'say', text: 'במשפט אחד קצר היו שני פרטים: צבע וכמות. בכל השמעה מקשיבים לפרט אחד.' },
      ],
    },
    {
      stage: 4,
      title: 'מלכודת: מילת שלילה',
      blocks: [
        { t: 'ens', rows: [
          { text: 'I don\'t want red balloons.', he: 'אני לא רוצה בלונים אדומים.', mark: ['don\'t', 'red'] },
          { text: 'I want blue balloons.', he: 'אני רוצה בלונים כחולים.', mark: ['blue'] },
        ] },
        {
          t: 'steps',
          steps: [
            { q: 'שומעים red – זאת התשובה?', a: 'לא בהכרח! לפני red שמענו don\'t = לא.' },
            { q: 'מה הדובר כן רוצה?', a: 'blue – בלונים כחולים.' },
          ],
          result: 'blue',
        },
        { t: 'tip', text: 'זה ששמענו מילה לא אומר שהיא התשובה. {הקשב|הקשיבי|הקשיבו} ל-not ול-don\'t שלפניה.' },
      ],
    },
    {
      stage: 4,
      title: 'מספרים שנשמעים דומה',
      blocks: [
        { t: 'say', text: '{הקשב|הקשיבי|הקשיבו} לכל זוג. {שים|שימי|שימו} לב לסוף המילה:' },
        { t: 'pairs', rows: [
          { a: 'thirteen', b: 'thirty', ha: '13', hb: '30', tip: 'בסוף thirteen יש teen ארוך, והדגש בסוף: thirTEEN. בסוף thirty יש ty קצר, והדגש בהתחלה: THIRty.' },
          { a: 'fourteen', b: 'forty', ha: '14', hb: '40', tip: 'forty נכתב בלי u!' },
          { a: 'fifteen', b: 'fifty', ha: '15', hb: '50', tip: 'מילה שנגמרת ב-teen היא מספר בין 13 ל-19. מילה שנגמרת ב-ty היא עשרות: 20, 30, 40, 50.' },
        ] },
      ],
    },
    {
      stage: 5,
      title: 'ננסה ביחד',
      blocks: [
        { t: 'listen', text: 'The party is on Friday at four o\'clock.', focus: 'באיזה יום המסיבה?', options: ['Sunday', 'Friday', 'Monday'], answer: 1, why: 'שמענו on Friday.', hideText: true },
      ],
      more: [[{ t: 'listen', text: 'My bag is green and my pencil is yellow.', focus: 'מה הצבע של התיק (bag)?', options: ['green', 'yellow', 'blue'], answer: 0, why: 'My bag is green. yellow הוא הצבע של העיפרון.', hideText: true }]],
    },
    {
      stage: 5,
      title: 'ננסה ביחד',
      blocks: [
        { t: 'quiz', prompt: '{הקשב|הקשיבי|הקשיבו} ו{בחר|בחרי|בחרו} את המספר:', audio: 'fifteen', audioOnly: true, options: ['15', '50'], answer: 0, hint: 'הסוף היה ארוך (teen) או קצר (ty)?', why: 'fifteen = 15.' },
      ],
    },
    {
      stage: 6,
      title: 'עכשיו לבד',
      blocks: [
        { t: 'quiz', prompt: '{הקשב|הקשיבי|הקשיבו} ו{בחר|בחרי|בחרו} את המספר:', audio: 'forty', audioOnly: true, options: ['14', '40'], answer: 1, why: 'forty = 40.' },
        { t: 'listen', text: 'I don\'t like cats. I like dogs.', focus: 'איזו חיה הדובר אוהב?', options: ['cats', 'dogs'], answer: 1, why: 'I don\'t like cats – לא אוהב חתולים. I like dogs – כן אוהב כלבים.', hideText: true },
      ],
    },
    {
      stage: 6,
      title: 'עכשיו לבד',
      blocks: [
        { t: 'listen', text: 'Dan is thirteen years old.', focus: 'בן כמה דן?', options: ['13', '30'], answer: 0, why: 'thirteen = 13.', hideText: true },
      ],
    },
    {
      stage: 7,
      title: 'סיכום',
      blocks: [
        { t: 'table', head: ['מתי', 'מה עושים'], rows: [['לפני', 'קוראים את השאלה: מה מחפשים?'], ['השמעה 1', 'מי? על מה? איפה?'], ['השמעה 2', 'מספרים, צבעים, ימים, not.']] },
        { t: 'tip', text: 'טיפ לזכירה: teen ארוך, ty קצר. ו-don\'t לפני מילה הופך אותה!' },
      ],
    },
  ],
};
