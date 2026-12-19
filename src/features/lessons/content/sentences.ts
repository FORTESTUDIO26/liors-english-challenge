import type { BuildSlot, Lesson } from '../model';

const WHO_WHY: Record<string, string> = {
  I: 'I = אני, כשמדברים על עצמי.',
  You: 'You = כשפונים אל מישהו.',
  He: 'He = ילד או גבר אחד.',
  She: 'She = ילדה או אישה אחת.',
  It: 'It = חפץ אחד או חיה.',
  We: 'We = אני ועוד מישהו.',
  They: 'They = כמה אנשים או דברים אחרים.',
};

function who(ask: string, options: string[], answer: string, why: string): BuildSlot {
  const wrong: Record<number, string> = {};
  options.forEach((o, i) => {
    if (o !== answer) wrong[i] = WHO_WHY[o] ?? '';
  });
  return { ask, options, answer: options.indexOf(answer), why, wrong };
}

function verb(pronoun: string, answer: 'am' | 'is' | 'are'): BuildSlot {
  const options = ['am', 'is', 'are'];
  return {
    ask: `איזה פועל מתאים ל-${pronoun}?`,
    options,
    answer: options.indexOf(answer),
    why: answer === 'am' ? 'I מקבלת am.' : answer === 'is' ? `${pronoun} הוא אחד – לכן is.` : `${pronoun} מקבל are.`,
    wrong: { 0: 'am מתאים רק ל-I.', 1: 'is מתאים ל-He, She, It.', 2: 'are מתאים ל-You, We, They.' },
  };
}

function how(ask: string, options: string[], answer: string, why: string): BuildSlot {
  return { ask, options, answer: options.indexOf(answer), why };
}

export const SENTENCES_LESSON: Lesson = {
  id: 'sentences',
  title: 'בונים משפט תיאור',
  desc: 'מי? + am / is / are + איך? = משפט שלם',
  art: 'track-writing',
  practice: '/run/writing',
  practiceLabel: 'כתיבה עצמאית',
  topic: '/writing',
  screens: [
    {
      stage: 1,
      title: 'היום נבנה משפטים',
      blocks: [
        { t: 'art', name: 'track-writing', size: 'lg' },
        { t: 'say', text: 'היום {נבנה|נבנה|נבנה} משפט באנגלית מאפס – כמו לבנות מגדל משלוש קוביות.', big: true },
        { t: 'say', text: 'בסוף השיעור {תדע|תדעי|תדעו} לכתוב משפט כמו She is tired, ולתרגם משפט קצר מעברית.' },
      ],
    },
    {
      stage: 2,
      title: 'שלוש קוביות',
      blocks: [
        { t: 'say', text: 'כל משפט תיאור בנוי משלושה חלקים, תמיד באותו סדר:' },
        { t: 'parts', who: 'She', verb: 'is', how: 'happy.', result: 'She is happy.' },
        { t: 'tip', text: 'מי? ← פועל ← איך? כמו רכבת: הקרון הראשון תמיד "מי".' },
      ],
    },
    {
      stage: 3,
      title: 'בונים צעד אחרי צעד',
      blocks: [
        {
          t: 'build',
          art: 'kid-she-tired',
          he: 'מה רואים בתמונה?',
          slots: [
            who('על מי אנחנו {מדברים|מדברות|מדברים}?', ['He', 'She', 'They'], 'She', 'בתמונה יש ילדה אחת – She.'),
            verb('She', 'is'),
            how('איך הילדה מרגישה?', ['tired', 'happy', 'hungry'], 'tired', 'העיניים שלה נעצמות ויש לה z z – tired, עייפה.'),
          ],
          result: 'She is tired.',
        },
      ],
    },
    {
      stage: 3,
      title: 'אות גדולה ונקודה',
      blocks: [
        { t: 'en', text: 'She is tired.', mark: ['S', '.'], big: true },
        { t: 'say', text: 'משפט באנגלית מתחיל תמיד באות גדולה: She ולא she.' },
        { t: 'say', text: 'ובסוף המשפט שמים נקודה.' },
        { t: 'fix', wrong: 'she is tired', right: 'She is tired.', why: 'חסרה אות גדולה בהתחלה, וחסרה נקודה בסוף.' },
      ],
    },
    {
      stage: 4,
      title: 'עוד משפטים',
      blocks: [
        { t: 'parts', who: 'I', verb: 'am', how: 'happy.', result: 'I am happy.' },
        { t: 'parts', who: 'He', verb: 'is', how: 'hungry.', result: 'He is hungry.' },
        { t: 'parts', who: 'It', verb: 'is', how: 'small.', result: 'It is small.' },
      ],
      more: [
        [
          { t: 'parts', who: 'We', verb: 'are', how: 'ready.', result: 'We are ready.' },
          { t: 'parts', who: 'They', verb: 'are', how: 'funny.', result: 'They are funny.' },
        ],
      ],
    },
    {
      stage: 4,
      title: 'מעברית לאנגלית',
      blocks: [
        {
          t: 'steps',
          stemHe: 'הן עייפות.',
          verbs: true,
          steps: [
            { q: 'מי? "הן" =', a: 'They' },
            { q: 'איזה פועל מתאים ל-They?', a: 'are' },
            { q: 'איך הן מרגישות? "עייפות" =', a: 'tired' },
          ],
          result: 'They are tired.',
        },
      ],
      more: [
        [
          {
            t: 'steps',
            stemHe: 'אני רעבה.',
            verbs: true,
            steps: [
              { q: 'מי? "אני" =', a: 'I' },
              { q: 'איזה פועל מתאים ל-I?', a: 'am' },
              { q: '"רעבה" =', a: 'hungry' },
            ],
            result: 'I am hungry.',
          },
        ],
        [
          {
            t: 'steps',
            stemHe: 'הוא מצחיק.',
            verbs: true,
            steps: [
              { q: 'מי? "הוא" =', a: 'He' },
              { q: 'איזה פועל מתאים ל-He?', a: 'is' },
              { q: '"מצחיק" =', a: 'funny' },
            ],
            result: 'He is funny.',
          },
        ],
      ],
    },
    {
      stage: 5,
      title: 'בונים ביחד',
      blocks: [
        {
          t: 'build',
          he: 'אנחנו מוכנים.',
          slots: [
            who('מי? "אנחנו" =', ['They', 'We', 'You'], 'We', 'אנחנו = We.'),
            verb('We', 'are'),
            how('"מוכנים" =', ['ready', 'funny', 'sad'], 'ready', 'מוכנים = ready.'),
          ],
          result: 'We are ready.',
        },
      ],
      more: [
        [
          {
            t: 'build',
            art: 'kid-he-cold',
            he: 'מה רואים בתמונה?',
            slots: [
              who('על מי מדברים?', ['She', 'He', 'It'], 'He', 'ילד אחד – He.'),
              verb('He', 'is'),
              how('איך הוא מרגיש?', ['cold', 'hungry', 'happy'], 'cold', 'יש לו צעיף והוא קופא – cold, קר.'),
            ],
            result: 'He is cold.',
          },
        ],
      ],
    },
    {
      stage: 5,
      title: 'בונים ביחד',
      blocks: [
        {
          t: 'build',
          he: 'היא שמחה.',
          slots: [
            who('מי? "היא" =', ['She', 'He', 'I'], 'She', 'היא = She.'),
            verb('She', 'is'),
            how('"שמחה" =', ['sad', 'happy', 'angry'], 'happy', 'שמחה = happy.'),
          ],
          result: 'She is happy.',
        },
      ],
    },
    {
      stage: 6,
      title: 'עכשיו לבד',
      blocks: [
        { t: 'quiz', prompt: 'איך כותבים באנגלית?', stemHe: 'הם רעבים.', options: ['They is hungry.', 'They are hungry.', 'They hungry.'], answer: 1, why: 'They + are + hungry.', wrong: { 0: 'They מקבל are, לא is.', 2: 'חסר הפועל are באמצע.' } },
        { t: 'quiz', prompt: 'איזה משפט כתוב נכון?', options: ['i am happy.', 'I am happy', 'I am happy.'], answer: 2, why: 'אות גדולה בהתחלה ונקודה בסוף.', wrong: { 0: 'I תמיד באות גדולה.', 1: 'חסרה נקודה בסוף.' } },
      ],
    },
    {
      stage: 6,
      title: 'עכשיו לבד',
      blocks: [
        { t: 'quiz', prompt: 'איך כותבים באנגלית?', stemHe: 'אני עייף.', options: ['I am tired.', 'I is tired.', 'Am I tired.'], answer: 0, why: 'I + am + tired.', wrong: { 1: 'I מקבלת am.', 2: 'הסדר הפוך – קודם "מי?", ואז am.' } },
      ],
    },
    {
      stage: 7,
      title: 'סיכום',
      blocks: [
        { t: 'parts', who: 'Who?', verb: 'am / is / are', how: 'How?' },
        { t: 'say', text: 'אות גדולה בהתחלה, נקודה בסוף.' },
        { t: 'tip', text: 'טיפ לזכירה: מי? ← פועל ← איך? ← נקודה.' },
      ],
    },
  ],
};
