import type { Lesson, QuizBlock } from '../model';

/** quiz: which pronoun replaces this phrase? */
function which(stem: string, options: string[], answer: string, why: string, extra: Partial<QuizBlock> = {}): QuizBlock {
  return {
    t: 'quiz',
    prompt: 'איזה כינוי גוף מחליף את המילים?',
    stem,
    options,
    answer: options.indexOf(answer),
    why,
    ...extra,
  };
}

export const PRONOUNS_LESSON: Lesson = {
  id: 'pronouns',
  title: 'כינויי גוף – מההתחלה',
  desc: 'מה זה I, You, He, She, It, We, They ומתי משתמשים בכל אחד',
  art: 'track-pronouns',
  practice: '/run/pronouns',
  practiceLabel: 'תרגול כינויי גוף',
  topic: '/pronouns',
  screens: [
    /* ------------------------------ 1 ------------------------------ */
    {
      stage: 1,
      title: 'היום נלמד על כינויי גוף',
      blocks: [
        { t: 'art', name: 'track-pronouns', size: 'lg' },
        { t: 'say', text: 'היום נכיר 7 מילים קטנות וחשובות מאוד באנגלית: I, You, He, She, It, We, They.', big: true },
        { t: 'say', text: 'בסוף השיעור {תדע|תדעי|תדעו} מה כל מילה אומרת, ואיך לבחור את המילה הנכונה – גם כשהשאלה מבלבלת.' },
        { t: 'tip', text: 'לא צריך לדעת כלום מראש. נתחיל ממש מההתחלה, צעד אחרי צעד.' },
      ],
    },
    /* ------------------------------ 2 ------------------------------ */
    {
      stage: 2,
      title: 'למה בכלל צריך כינויי גוף?',
      blocks: [
        { t: 'say', text: '{קרא|קראי|קראו} את שלושת המשפטים:' },
        { t: 'he', lines: ['ליאור אוהבת להתעמל.', 'ליאור מתאמנת בכל יום.', 'ליאור שמחה.'], mark: ['ליאור'] },
        { t: 'say', text: '{שמת|שמת|שמתם} לב כמה פעמים אמרנו את השם ליאור? שלוש פעמים! זה נשמע קצת מוזר, נכון?' },
      ],
    },
    {
      stage: 2,
      title: 'מילה אחת במקום השם',
      blocks: [
        { t: 'say', text: 'עכשיו {קרא|קראי|קראו} שוב:' },
        { t: 'he', lines: ['ליאור אוהבת להתעמל.', 'היא מתאמנת בכל יום.', 'היא שמחה.'], mark: ['היא'] },
        { t: 'say', text: 'במקום לחזור שוב ושוב על השם של ליאור, השתמשנו במילה "היא".' },
        { t: 'tip', text: 'למילה שמחליפה את השם קוראים כינוי גוף. גם באנגלית יש כינויי גוף!' },
      ],
      more: [
        [
          { t: 'he', lines: ['דן משחק כדורגל.', 'הוא בועט בכדור.'], mark: ['הוא'] },
          { t: 'say', text: 'במקום לומר שוב "דן", אמרנו "הוא". "הוא" הוא כינוי גוף.' },
        ],
        [
          { t: 'he', lines: ['נועה ואני חברות.', 'אנחנו הולכות יחד לבית הספר.'], mark: ['אנחנו'] },
          { t: 'say', text: 'במקום לומר "נועה ואני", אמרנו "אנחנו". גם "אנחנו" הוא כינוי גוף.' },
        ],
      ],
    },
    /* ------------------------------ 3: one pronoun per screen ------------------------------ */
    {
      stage: 3,
      title: 'I – אני',
      blocks: [
        { t: 'card', en: 'I', he: 'אני', art: 'pron-i', text: 'כשאני מדבר{|ת|/ת} על עצמי, אני משתמש{|ת|/ת} במילה I.', big: true },
        { t: 'en', text: 'I am happy.', he: 'אני {שמח|שמחה|שמח/ה}.', mark: ['I'] },
        { t: 'tip', text: 'I תמיד נכתבת באות גדולה – גם באמצע משפט!' },
      ],
      more: [[{ t: 'en', text: 'I am ready.', he: 'אני {מוכן|מוכנה|מוכן/ה}.', mark: ['I'] }, { t: 'en', text: 'Dan and I are friends.', he: 'דן ואני חברים.', mark: ['I'] }]],
    },
    {
      stage: 3,
      title: 'You – אתה, את, אתם, אתן',
      blocks: [
        { t: 'card', en: 'You', he: 'אתה · את · אתם · אתן', art: 'pron-you', text: 'כשאני מדבר{|ת|/ת} אל מישהו, אני משתמש{|ת|/ת} במילה You.', big: true },
        { t: 'en', text: 'You are funny.', he: 'אתה מצחיק.', mark: ['You'] },
        { t: 'say', text: 'גם כשאני מדבר{|ת|/ת} אל כמה אנשים – משתמשים באותה מילה, You.' },
        { t: 'en', text: 'You are ready.', he: 'אתן מוכנות.', mark: ['You'] },
        { t: 'tip', text: 'בעברית יש 4 מילים (אתה, את, אתם, אתן). באנגלית יש רק אחת: You.' },
      ],
    },
    {
      stage: 3,
      title: 'He – הוא',
      blocks: [
        { t: 'card', en: 'He', he: 'הוא', art: 'pron-he', text: 'He מחליף שם של ילד, איש או גבר אחד.', big: true },
        { t: 'swap', from: 'Dan is happy.', word: 'Dan', by: 'He', he: 'דן שמח. ← הוא שמח.' },
      ],
      more: [[{ t: 'swap', from: 'My dad is tall.', word: 'My dad', by: 'He', he: 'אבא שלי גבוה. ← הוא גבוה.' }]],
    },
    {
      stage: 3,
      title: 'She – היא',
      blocks: [
        { t: 'card', en: 'She', he: 'היא', art: 'pron-she', text: 'She מחליף שם של ילדה, אישה או בחורה אחת.', big: true },
        { t: 'swap', from: 'Maya is tired.', word: 'Maya', by: 'She', he: 'מאיה עייפה. ← היא עייפה.' },
      ],
      more: [[{ t: 'swap', from: 'My mom is kind.', word: 'My mom', by: 'She', he: 'אמא שלי אדיבה. ← היא אדיבה.' }]],
    },
    {
      stage: 3,
      title: 'It – זה, זאת',
      blocks: [
        { t: 'card', en: 'It', he: 'זה · זאת', art: 'lesson-ball-red', text: 'It משמש כשמדברים על חפץ אחד.', big: true },
        { t: 'swap', from: 'The ball is red.', word: 'The ball', by: 'It', he: 'הכדור אדום. ← הוא אדום.' },
        { t: 'say', text: 'גם על בעל חיים, כשלא אומרים אם הוא זכר או נקבה, משתמשים ב-It.' },
        { t: 'tip', text: 'בעברית אומרים "היא" על מכונית. באנגלית על מכונית אומרים בדרך כלל It.' },
      ],
      more: [
        [
          { t: 'art', name: 'pron-it', size: 'sm' },
          { t: 'swap', from: 'The dog is hungry.', word: 'The dog', by: 'It', he: 'הכלב רעב. ← הוא רעב.' },
        ],
        [{ t: 'swap', from: 'The car is fast.', word: 'The car', by: 'It', he: 'המכונית מהירה. ← היא מהירה.' }],
      ],
    },
    {
      stage: 3,
      title: 'We – אנחנו',
      blocks: [
        { t: 'card', en: 'We', he: 'אנחנו', art: 'lesson-we-mascot', text: 'אם אני חלק מהקבוצה, משתמשים ב-We.', big: true },
        { t: 'swap', from: 'Noa and I are happy.', word: 'Noa and I', by: 'We', he: 'נועה ואני שמחות. ← אנחנו שמחות.' },
        { t: 'tip', text: 'רואים I בתוך הקבוצה? אז זה We.' },
      ],
      more: [[{ t: 'swap', from: 'My brother and I are hungry.', word: 'My brother and I', by: 'We', he: 'אחי ואני רעבים. ← אנחנו רעבים.' }]],
    },
    {
      stage: 3,
      title: 'They – הם, הן',
      blocks: [
        { t: 'card', en: 'They', he: 'הם · הן', art: 'lesson-they-girls', text: 'כשאני מספר{|ת|/ת} על כמה אנשים או כמה דברים אחרים, אני משתמש{|ת|/ת} ב-They.', big: true },
        { t: 'swap', from: 'The girls are happy.', word: 'The girls', by: 'They', he: 'הבנות שמחות. ← הן שמחות.' },
        { t: 'art', name: 'lesson-books', size: 'sm' },
        { t: 'swap', from: 'The books are new.', word: 'The books', by: 'They', he: 'הספרים חדשים. ← הם חדשים.' },
        { t: 'tip', text: 'They מתאים גם לבנים, גם לבנות וגם לחפצים – כשיש יותר מאחד.' },
      ],
      more: [
        [
          { t: 'art', name: 'lesson-they-boys', size: 'sm' },
          { t: 'swap', from: 'The boys are tall.', word: 'The boys', by: 'They', he: 'הבנים גבוהים. ← הם גבוהים.' },
        ],
      ],
    },
    {
      stage: 3,
      title: 'We, You או They? מי מדבר ועל מי',
      blocks: [
        { t: 'say', text: 'שלוש המילים האלה מדברות על קבוצה. ההבדל הוא איפה אני נמצא{|ת|/ת}:' },
        {
          t: 'compare',
          rows: [
            { en: 'We', art: 'pron-we', text: 'אני חלק מהקבוצה.', ex: 'Mom and I', exTo: 'We' },
            { en: 'You', art: 'lesson-you-group', text: 'אני מדבר{|ת|/ת} אל הקבוצה.', ex: 'You and Dad', exTo: 'You' },
            { en: 'They', art: 'pron-they', text: 'אני מדבר{|ת|/ת} על הקבוצה.', ex: 'Mom and Dad', exTo: 'They' },
          ],
        },
      ],
    },
    /* ------------------------------ 4: worked examples ------------------------------ */
    {
      stage: 4,
      title: 'איך פותרים? 6 שאלות קטנות',
      blocks: [
        { t: 'say', text: 'כשלא בטוחים, שואלים את עצמנו לפי הסדר:' },
        {
          t: 'table',
          rows: [
            ['1. האם אני מדבר{|ת|/ת} על עצמי?', 'I'],
            ['2. האם אני חלק מהקבוצה?', 'We'],
            ['3. האם אני פונה אל מישהו?', 'You'],
            ['4. האם מדובר באדם אחד?', 'He / She'],
            ['5. האם מדובר בחפץ אחד או בחיה?', 'It'],
            ['6. כמה אנשים או דברים?', 'They'],
          ],
          en: 1,
        },
      ],
    },
    {
      stage: 4,
      title: 'דוגמה פתורה: My sister and I',
      blocks: [
        {
          t: 'steps',
          stem: 'My sister and I',
          mark: ['I'],
          steps: [
            { q: 'מה יש כאן?', a: 'אחותי (my sister) ואני (I).' },
            { q: 'האם אני חלק מהקבוצה?', a: 'כן! יש כאן את המילה I.' },
            { q: 'אז איזה כינוי גוף?', a: 'אני חלק מהקבוצה, לכן התשובה היא We.' },
          ],
          result: 'We',
        },
      ],
      more: [
        [
          {
            t: 'steps',
            stem: 'Mom and I',
            mark: ['I'],
            steps: [
              { q: 'מה יש כאן?', a: 'אמא ואני.' },
              { q: 'האם אני חלק מהקבוצה?', a: 'כן, יש I.' },
            ],
            result: 'We',
          },
        ],
      ],
    },
    {
      stage: 4,
      title: 'דוגמה פתורה: My dad',
      blocks: [
        {
          t: 'steps',
          stem: 'My dad',
          steps: [
            { q: 'האם אני מדבר{|ת|/ת} על עצמי או פונה אל מישהו?', a: 'לא. אני מספר{|ת|/ת} על אבא.' },
            { q: 'כמה אנשים?', a: 'אדם אחד – אבא שלי.' },
            { q: 'בן או בת?', a: 'אבא הוא גבר, לכן He.' },
          ],
          result: 'He',
        },
        {
          t: 'steps',
          stem: 'Maya',
          steps: [
            { q: 'כמה אנשים?', a: 'אחת – מאיה.' },
            { q: 'בן או בת?', a: 'מאיה היא ילדה, לכן She.' },
          ],
          result: 'She',
        },
      ],
    },
    {
      stage: 4,
      title: 'דוגמה פתורה: The computer',
      blocks: [
        {
          t: 'steps',
          stem: 'The computer',
          steps: [
            { q: 'האם זה אדם?', a: 'לא. מחשב הוא חפץ.' },
            { q: 'כמה מחשבים?', a: 'אחד.' },
            { q: 'אז?', a: 'חפץ אחד – It.' },
          ],
          result: 'It',
        },
        {
          t: 'steps',
          stem: 'The dog',
          steps: [
            { q: 'האם זה אדם?', a: 'לא, זה כלב – בעל חיים.' },
            { q: 'אמרו לנו אם הוא זכר או נקבה?', a: 'לא. לכן It.' },
          ],
          result: 'It',
        },
      ],
    },
    {
      stage: 4,
      title: 'דוגמה פתורה: You and Dad',
      blocks: [
        {
          t: 'steps',
          stem: 'You and Dad',
          mark: ['You'],
          steps: [
            { q: 'האם אני בקבוצה?', a: 'לא. אין כאן I.' },
            { q: 'האם אני פונה אל מישהו?', a: 'כן! יש כאן You – אני מדבר{|ת|/ת} אל אתה ואבא.' },
          ],
          result: 'You',
        },
        {
          t: 'steps',
          stem: 'My friends',
          steps: [
            { q: 'האם אני בקבוצה? האם אני פונה אליהם?', a: 'לא ולא. אני מספר{|ת|/ת} עליהם.' },
            { q: 'כמה?', a: 'כמה חברים – יותר מאחד.' },
          ],
          result: 'They',
        },
      ],
    },
    {
      stage: 4,
      title: 'דוגמה פתורה: The books',
      blocks: [
        {
          t: 'steps',
          stem: 'The books',
          steps: [
            { q: 'האם זה אדם?', a: 'לא, אלה ספרים – חפצים.' },
            { q: 'כמה ספרים?', a: 'books – יש s בסוף, כלומר כמה ספרים.' },
            { q: 'אז?', a: 'כמה דברים – They (לא It!).' },
          ],
          result: 'They',
        },
      ],
      more: [
        [
          {
            t: 'steps',
            stem: 'Mom and Dad',
            steps: [
              { q: 'האם יש כאן I או You?', a: 'לא.' },
              { q: 'כמה אנשים?', a: 'שניים – אני מדבר{|ת|/ת} עליהם.' },
            ],
            result: 'They',
          },
        ],
      ],
    },
    /* ------------------------------ 5: guided ------------------------------ */
    {
      stage: 5,
      title: 'ננסה ביחד',
      blocks: [
        which('My brother', ['He', 'She', 'They'], 'He', 'אח הוא ילד אחד – He.', { hint: 'כמה אנשים? בן או בת?', wrong: { 1: 'She מתאים לבת. אח הוא בן.', 2: 'They מתאים לכמה אנשים. כאן יש רק אח אחד.' } }),
      ],
      more: [
        [which('The girl', ['He', 'She', 'It'], 'She', 'ילדה אחת – She.', { hint: 'בן או בת?', wrong: { 0: 'He מתאים לבן.', 2: 'It מתאים לחפץ, לא לאדם.' } })],
      ],
    },
    {
      stage: 5,
      title: 'ננסה ביחד',
      blocks: [
        which('Noa and I', ['They', 'We', 'You'], 'We', 'יש כאן I – אני חלק מהקבוצה, לכן We.', {
          hint: 'חפש{|י|ו} את המילה I.',
          wrong: { 0: 'They זה כשאני לא בקבוצה. כאן יש I – אני בפנים!', 2: 'You זה כשאני פונה אל מישהו. כאן אני חלק מהקבוצה.' },
          extra: { t: 'art', name: 'pron-we', size: 'sm', caption: 'אני בתוך העיגול – We' },
        }),
      ],
    },
    {
      stage: 5,
      title: 'ננסה ביחד',
      blocks: [
        which('The pencils', ['It', 'They', 'He'], 'They', 'כמה עפרונות – They.', {
          hint: 'כמה עפרונות יש? {שים|שימי|שימו} לב לסוף המילה.',
          wrong: { 0: 'It הוא לחפץ אחד. pencils – יש s, כלומר כמה.', 2: 'He הוא לבן אחד, לא לחפצים.' },
        }),
      ],
    },
    /* ------------------------------ 6: on your own ------------------------------ */
    {
      stage: 6,
      title: 'עכשיו לבד',
      blocks: [
        which('My mom', ['She', 'He', 'It'], 'She', 'אמא היא אישה אחת – She.', { wrong: { 1: 'He מתאים לגבר. אמא היא אישה.', 2: 'It מתאים לחפץ, לא לאדם.' } }),
        which('The table', ['They', 'He', 'It'], 'It', 'שולחן אחד הוא חפץ – It.', { wrong: { 0: 'They מתאים לכמה דברים. כאן יש שולחן אחד.', 1: 'He מתאים לאדם, לא לחפץ.' } }),
      ],
    },
    {
      stage: 6,
      title: 'עכשיו לבד',
      blocks: [
        which('Dan and Tom', ['We', 'They', 'You'], 'They', 'שני ילדים, ואני לא חלק מהם – They.', { wrong: { 0: 'We כולל אותי. כאן אין I.', 2: 'You זה כשפונים אליהם. כאן מספרים עליהם.' } }),
        which('You and your sister', ['You', 'They', 'She'], 'You', 'יש כאן You – פונים אליהם, לכן You.', { wrong: { 1: 'יש כאן You – אני מדבר{|ת|/ת} אליהם, לא עליהם.', 2: 'She מתאים לבת אחת. כאן יש שניים.' } }),
      ],
    },
    /* ------------------------------ 7 ------------------------------ */
    {
      stage: 7,
      title: 'סיכום: 7 כינויי הגוף',
      blocks: [
        {
          t: 'table',
          head: ['באנגלית', 'בעברית'],
          rows: [
            ['I', 'אני'],
            ['You', 'אתה, את, אתם, אתן'],
            ['He', 'הוא (אדם אחד)'],
            ['She', 'היא (אדם אחת)'],
            ['It', 'חפץ אחד או חיה'],
            ['We', 'אנחנו (אני בקבוצה)'],
            ['They', 'הם, הן (כמה אחרים)'],
          ],
          en: 0,
        },
        { t: 'tip', text: 'טיפ לזכירה: יש I בקבוצה? זה We. יש You בקבוצה? זה You. אין אף אחד מהם? זה They.' },
      ],
    },
  ],
};
