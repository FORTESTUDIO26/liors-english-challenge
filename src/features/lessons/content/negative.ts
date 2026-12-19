import type { Lesson, QuizBlock } from '../model';

function quiz(stemHe: string, options: string[], answer: string, why: string, extra: Partial<QuizBlock> = {}): QuizBlock {
  return { t: 'quiz', prompt: '{בחר|בחרי|בחרו} את המשפט הנכון:', stemHe, options, answer: options.indexOf(answer), why, ...extra };
}

export const NEGATIVE_LESSON: Lesson = {
  id: 'negative',
  title: 'משפטי שלילה מההתחלה',
  desc: 'איך אומרים "לא" באנגלית, ומה זה isn\'t ו-aren\'t',
  art: 'track-grammar',
  practice: '/run/tobe?focus=neg',
  practiceLabel: 'תרגול משפטי שלילה',
  topic: '/grammar',
  screens: [
    {
      stage: 1,
      title: 'היום נלמד להגיד "לא"',
      blocks: [
        { t: 'art', name: 'kid-she-sad', size: 'lg' },
        { t: 'say', text: 'היום נלמד להפוך משפט כמו "היא שמחה" למשפט "היא לא שמחה".', big: true },
        { t: 'say', text: 'בסוף השיעור {תדע|תדעי|תדעו} איפה שמים את המילה not, ומה פירוש הקיצורים isn\'t ו-aren\'t.' },
      ],
    },
    {
      stage: 2,
      title: 'משפט חיובי ומשפט שלילי',
      blocks: [
        { t: 'say', text: 'משפט חיובי אומר שמשהו כן נכון. משפט שלילי אומר שמשהו לא נכון.' },
        { t: 'he', lines: ['אני שמחה.', 'אני לא שמחה.'], mark: ['לא'] },
        { t: 'he', lines: ['הוא רעב.', 'הוא לא רעב.'], mark: ['לא'] },
        { t: 'say', text: 'בעברית הוספנו מילה אחת: "לא". המילה הזאת הופכת את המשפט לשלילי.' },
      ],
    },
    {
      stage: 2,
      title: 'באנגלית: not',
      blocks: [
        { t: 'say', text: 'באנגלית המילה not עוזרת לנו להפוך את המשפט לשלילי.', big: true },
        { t: 'insert', words: ['She', 'is', 'happy.'], at: 2, word: 'not', he: 'היא לא שמחה.', verbs: true },
        { t: 'tip', text: 'not מגיעה מיד אחרי am, is או are.' },
      ],
      more: [[{ t: 'insert', words: ['We', 'are', 'cold.'], at: 2, word: 'not', he: 'אנחנו לא קרים.', verbs: true }]],
    },
    {
      stage: 3,
      title: 'זוגות: חיובי ושלילי',
      blocks: [
        { t: 'ens', verbs: true, rows: [
          { text: 'I am tired.', he: 'אני {עייף|עייפה|עייף/ה}.' },
          { text: 'I am not tired.', he: 'אני לא {עייף|עייפה|עייף/ה}.' },
        ] },
        { t: 'ens', verbs: true, rows: [
          { text: 'He is hungry.', he: 'הוא רעב.' },
          { text: 'He is not hungry.', he: 'הוא לא רעב.' },
        ] },
        { t: 'ens', verbs: true, rows: [
          { text: 'They are ready.', he: 'הם מוכנים.' },
          { text: 'They are not ready.', he: 'הם לא מוכנים.' },
        ] },
      ],
    },
    {
      stage: 4,
      title: 'לומדים יחד: איפה שמים את not?',
      blocks: [
        {
          t: 'steps',
          stem: 'He is hungry.',
          verbs: true,
          steps: [
            { q: 'שלב 1: {מצא|מצאי|מצאו} את am, is או are.', a: 'במשפט יש is.' },
            { q: 'שלב 2: איפה שמים את not?', a: 'מיד אחרי is.' },
          ],
          result: 'He is not hungry.',
          resultHe: 'הוא לא רעב.',
        },
      ],
      more: [
        [
          {
            t: 'steps',
            stem: 'You are cold.',
            verbs: true,
            steps: [
              { q: 'שלב 1: {מצא|מצאי|מצאו} את am, is או are.', a: 'במשפט יש are.' },
              { q: 'שלב 2: איפה שמים את not?', a: 'מיד אחרי are.' },
            ],
            result: 'You are not cold.',
            resultHe: 'אתה לא קר.',
          },
        ],
      ],
    },
    {
      stage: 5,
      title: 'עכשיו {אתה בוחר|את בוחרת|אתם בוחרים} איפה',
      blocks: [
        { t: 'say', text: '{לחץ|לחצי|לחצו} על המקום שבו צריך להכניס את not:' },
        { t: 'place', words: ['They', 'are', 'tired.'], word: 'not', at: 2, why: 'not מגיעה מיד אחרי are.', he: 'הם לא עייפים.', verbs: true },
      ],
      more: [
        [{ t: 'place', words: ['I', 'am', 'cold.'], word: 'not', at: 2, why: 'not מגיעה מיד אחרי am.', he: 'אני לא {קר|קרה|קר/ה}.', verbs: true }],
        [{ t: 'place', words: ['The', 'dog', 'is', 'wet.'], word: 'not', at: 3, why: 'not מגיעה מיד אחרי is – לא אחרי the ולא אחרי dog.', he: 'הכלב לא רטוב.', verbs: true }],
      ],
    },
    {
      stage: 5,
      title: 'מה זה isn\'t ו-aren\'t?',
      blocks: [
        { t: 'say', text: 'באנגלית אוהבים לקצר. שתי מילים מתחברות למילה אחת, והגרש (\') מסמן את האות שנעלמה.' },
        { t: 'table', rows: [['is not', 'isn\'t'], ['are not', 'aren\'t'], ['I am not', 'I\'m not']], en: 'both', head: ['מלא', 'קיצור'] },
        { t: 'tip', text: 'בקיצור isn\'t האות o של not נעלמה, ובמקומה בא הגרש: is + n\'t.' },
        { t: 'ens', rows: [{ text: 'She isn\'t happy.', he: 'היא לא שמחה.' }, { text: 'They aren\'t tired.', he: 'הם לא עייפים.' }, { text: 'I\'m not hungry.', he: 'אני לא {רעב|רעבה|רעב/ה}.' }] },
      ],
    },
    {
      stage: 5,
      title: 'טעויות נפוצות',
      blocks: [
        { t: 'fix', wrong: 'She not happy.', right: 'She is not happy.', why: 'שכחנו את is! not לא מחליפה את הפועל – היא באה אחריו.', verbs: true },
        { t: 'fix', wrong: 'They not are tired.', right: 'They are not tired.', why: 'הסדר הפוך. קודם are, ורק אחר כך not.', verbs: true },
        { t: 'fix', wrong: 'I amn\'t hungry.', right: 'I\'m not hungry.', why: 'באנגלית אין מילה amn\'t. עם I מקצרים את am: I\'m not.' },
      ],
    },
    {
      stage: 6,
      title: 'עכשיו לבד',
      blocks: [
        quiz('הוא לא רעב.', ['He not hungry.', 'He is not hungry.', 'He not is hungry.'], 'He is not hungry.', 'קודם is, ואחריו not.', {
          wrong: { 0: 'חסר הפועל is.', 2: 'הסדר הפוך – is באה לפני not.' },
        }),
        quiz('אני לא {עייף|עייפה|עייף/ה}.', ['I amn\'t tired.', 'I\'m not tired.', 'I not tired.'], 'I\'m not tired.', 'עם I מקצרים כך: I\'m not.', {
          wrong: { 0: 'אין באנגלית amn\'t.', 2: 'חסר הפועל am.' },
        }),
      ],
    },
    {
      stage: 6,
      title: 'עכשיו לבד',
      blocks: [
        { t: 'quiz', prompt: 'מה הקיצור של are not?', options: ['aren\'t', 'isn\'t', 'arn\'t'], answer: 0, why: 'are + n\'t = aren\'t.', wrong: { 1: 'isn\'t הוא הקיצור של is not.', 2: 'האות e נשארת: aren\'t.' } },
        { t: 'quiz', prompt: '{בחר|בחרי|בחרו} את המילה החסרה:', stem: 'It ___ cold.', options: ['isn\'t', 'aren\'t', 'amn\'t'], answer: 0, why: 'It מקבל is, ולכן isn\'t.', full: 'It isn\'t cold.', wrong: { 1: 'aren\'t מתאים ל-You, We, They.', 2: 'אין באנגלית amn\'t.' } },
      ],
    },
    {
      stage: 7,
      title: 'סיכום',
      blocks: [
        { t: 'ens', verbs: true, rows: [{ text: 'I am not happy.' }, { text: 'She is not happy.' }, { text: 'They are not happy.' }] },
        { t: 'table', rows: [['is not', 'isn\'t'], ['are not', 'aren\'t'], ['I am not', 'I\'m not']], en: 'both', head: ['מלא', 'קיצור'] },
        { t: 'tip', text: 'טיפ לזכירה: קודם am / is / are, ואז not. not אף פעם לא באה לבד.' },
      ],
    },
  ],
};
