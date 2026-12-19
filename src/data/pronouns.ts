import type { ChoiceOption, ChoiceQuestion, Question } from '../types';

export type PronounId = 'I' | 'You' | 'He' | 'She' | 'It' | 'We' | 'They';

export interface PronounInfo {
  id: PronounId;
  he: string;
  explainHe: string;
  picture: string;
  be: 'am' | 'is' | 'are';
}

export const PRONOUNS: PronounInfo[] = [
  { id: 'I', he: 'אני', explainHe: 'כשאני מדבר{|ת|/ת} על עצמי.', picture: 'pron-i', be: 'am' },
  { id: 'You', he: 'אתה, את, אתם, אתן', explainHe: 'כשפונים אל מישהו או אל קבוצה – "אתה", "את", "אתם", "אתן".', picture: 'pron-you', be: 'are' },
  { id: 'He', he: 'הוא', explainHe: 'בן, איש או גבר אחד.', picture: 'pron-he', be: 'is' },
  { id: 'She', he: 'היא', explainHe: 'בת, אישה או ילדה אחת.', picture: 'pron-she', be: 'is' },
  { id: 'It', he: 'זה, זאת', explainHe: 'חפץ אחד, או בעל חיים כשלא יודעים אם הוא זכר או נקבה.', picture: 'pron-it', be: 'is' },
  { id: 'We', he: 'אנחנו', explainHe: 'קבוצה שאני חלק ממנה (אני + עוד מישהו).', picture: 'pron-we', be: 'are' },
  { id: 'They', he: 'הם, הן', explainHe: 'כמה אנשים או כמה דברים – בלי לכלול אותי.', picture: 'pron-they', be: 'are' },
];

export const PRONOUN_BY_ID = Object.fromEntries(PRONOUNS.map((p) => [p.id, p])) as Record<PronounId, PronounInfo>;

/** Why a chosen pronoun is wrong – short, specific explanation */
function whyNot(chosen: PronounId, correct: PronounId, phrase: string): string {
  const c = PRONOUN_BY_ID[correct];
  const parts: string[] = [];
  if (chosen === 'We' && correct === 'They') parts.push('We כולל אותי. כאן אני לא חלק מהקבוצה, לכן משתמשים ב-They.');
  else if (chosen === 'They' && correct === 'We') parts.push('יש כאן "I" או "me" – אני חלק מהקבוצה! לכן זה We.');
  else if (chosen === 'They' && correct === 'You') parts.push('כשיש "you" בקבוצה – פונים אליהם, לכן זה You.');
  else if (chosen === 'You' && correct === 'They') parts.push('אני לא פונה אליהם, אני מדבר{|ת|/ת} עליהם – לכן They.');
  else if ((chosen === 'He' || chosen === 'She' || chosen === 'It') && correct === 'They')
    parts.push('יש כאן יותר מאחד (רבים), לכן צריך They.');
  else if (chosen === 'They' && (correct === 'He' || correct === 'She' || correct === 'It'))
    parts.push('יש כאן רק אחד (יחיד), לכן לא They.');
  else if (chosen === 'It' && (correct === 'He' || correct === 'She'))
    parts.push('It משמש לחפצים או בעלי חיים. לאדם משתמשים ב-He או She.');
  else if ((chosen === 'He' || chosen === 'She') && correct === 'It')
    parts.push('זה חפץ (או חיה), לא אדם – לכן It.');
  else if (chosen === 'He' && correct === 'She') parts.push('מדובר בבת או אישה – לכן She.');
  else if (chosen === 'She' && correct === 'He') parts.push('מדובר בבן או איש – לכן He.');
  parts.push(`"${phrase}" = ${c.id} (${c.he}).`);
  return parts.join(' ');
}

function opt(p: PronounId, correct: PronounId, phrase: string): ChoiceOption {
  return { id: p, label: p, lang: 'en', why: p === correct ? undefined : whyNot(p, correct, phrase) };
}

const DEFAULT_DISTRACT: Record<PronounId, PronounId[]> = {
  I: ['We', 'You', 'She'],
  You: ['They', 'We', 'He'],
  He: ['She', 'It', 'They'],
  She: ['He', 'It', 'They'],
  It: ['He', 'She', 'They'],
  We: ['They', 'You', 'I'],
  They: ['We', 'You', 'He'],
};

function pronounChoice(
  id: string,
  mode: string,
  prompt: string,
  stem: string,
  answer: PronounId,
  phrase: string,
  extra: Partial<ChoiceQuestion> = {},
  distract?: PronounId[],
): ChoiceQuestion {
  const ds = distract ?? DEFAULT_DISTRACT[answer];
  return {
    id,
    kind: 'choice',
    skill: 'pronouns',
    itemId: `pron:${answer}`,
    mode,
    prompt,
    stem,
    audio: stem.includes('___') ? undefined : stem,
    options: [answer, ...ds].map((p) => opt(p, answer, phrase)),
    correct: [answer],
    explain: `${PRONOUN_BY_ID[answer].id} = ${PRONOUN_BY_ID[answer].he}. ${PRONOUN_BY_ID[answer].explainHe}`,
    ...extra,
  };
}

/* ---------------- 1. Replace a name / phrase with a pronoun ---------------- */
// includes the examples from page 13 of the book
const REPLACE: [string, PronounId, PronounId[]?][] = [
  ['Mom and I', 'We', ['They', 'You', 'She']],
  ['Dan', 'He'],
  ['The girl', 'She'],
  ['My friends', 'They'],
  ['The computer', 'It'],
  ['You and Dad', 'You', ['They', 'We', 'He']],
  ['My sister', 'She'],
  ['The boys', 'They'],
  ['My brother and I', 'We', ['They', 'He', 'You']],
  ['The book', 'It'],
  ['The books', 'They', ['It', 'We', 'He']],
  ['You and your friends', 'You', ['They', 'We', 'I']],
  ['The girl and her mother', 'They', ['She', 'We', 'You']],
  ['My parents and I', 'We', ['They', 'I', 'You']],
  ['My father', 'He'],
  ['Grandma', 'She'],
  ['The cats', 'They', ['It', 'We', 'She']],
  ['The sofa', 'It'],
  ['The students', 'They'],
  ['My mother', 'She'],
  ['Mr. Cohen', 'He'],
  ['Mrs. Levi', 'She'],
  ['The flat', 'It'],
  ['You and I', 'We', ['You', 'They', 'I']],
  ['The piano', 'It'],
  ['The children', 'They'],
  ['My brother', 'He'],
  ['Dad and I', 'We', ['They', 'He', 'You']],
  ['The guitars', 'They', ['It', 'We', 'You']],
  ['The boy', 'He'],
];

/* ---------------- 2. Complete the sentence with a pronoun ---------------- */
const FILL: [string, PronounId, string, PronounId[]?][] = [
  ['___ am ten years old.', 'I', 'רק עם I משתמשים ב-am.', ['We', 'She', 'They']],
  ['Dan is my friend. ___ is funny.', 'He', 'Dan הוא בן – He.'],
  ['Maya is tall. ___ is my friend.', 'She', 'Maya היא בת – She.'],
  ['This is my dog. ___ is small.', 'It', 'כלב (כשלא יודעים זכר או נקבה) – It.', ['He', 'They', 'We']],
  ['Mom and I are at home. ___ are happy.', 'We', 'Mom and I – אני חלק מהקבוצה – We.'],
  ['The boys are at school. ___ are hungry.', 'They', 'The boys – כמה בנים – They.'],
  ['Dana, ___ are my best friend!', 'You', 'פונים אל Dana – You.', ['She', 'They', 'I']],
  ['My grandpa is old. ___ is kind.', 'He', 'grandpa – סבא – He.'],
  ['The books are on the sofa. ___ are new.', 'They', 'books – ספרים (רבים) – They.', ['It', 'We', 'He']],
  ['My sister and I are tired. ___ are in bed.', 'We', 'My sister and I – כולל אותי – We.'],
  ['The ball is red. ___ is new.', 'It', 'ball – חפץ – It.', ['He', 'She', 'They']],
  ['Mrs. Cohen is a teacher. ___ is nice.', 'She', 'Mrs. – גברת – She.'],
];

/* ---------------- 3. Pronoun → Hebrew meaning and back ---------------- */

/* ---------------- 4. Who is "they"? (pronoun inside a short text) -------- */
const IN_TEXT: { text: string; q: string; options: string[]; answer: number; p: PronounId; why: string }[] = [
  { text: 'Tom and Ben are brothers. They are funny.', q: 'Who are "They"?', options: ['Tom and Ben', 'Tom', 'Ben and I'], answer: 0, p: 'They', why: 'They מחליף את Tom and Ben – שני אנשים שאני מדבר{|ת|/ת} עליהם.' },
  { text: 'This is my cat. It is black and white.', q: 'What is "It"?', options: ['the cat', 'my mom', 'me'], answer: 0, p: 'It', why: 'It מחליף את the cat – החתול.' },
  { text: 'My sister is ten. She is a student.', q: 'Who is "She"?', options: ['my sister', 'my brother', 'the teacher'], answer: 0, p: 'She', why: 'She מחליף את my sister – אחותי, שהוזכרה קודם.' },
  { text: 'Dad and I are in the kitchen. We are hungry.', q: 'Who are "We"?', options: ['Dad and I', 'Dad', 'the children'], answer: 0, p: 'We', why: 'We = אני + אבא. אני חלק מהקבוצה.' },
  { text: 'Mr. Levi is our teacher. He is tall.', q: 'Who is "He"?', options: ['Mr. Levi', 'the students', 'my mother'], answer: 0, p: 'He', why: 'He מחליף את Mr. Levi – המורה.' },
  { text: 'The girls are in the dining room. They are happy.', q: 'Who are "They"?', options: ['the girls', 'the dining room', 'we'], answer: 0, p: 'They', why: 'They מחליף את the girls – הבנות.' },
  { text: 'I have a new guitar. It is red.', q: 'What is "It"?', options: ['the guitar', 'me', 'the song'], answer: 0, p: 'It', why: 'It מחליף את the guitar – הגיטרה.' },
];

/* ---------------- 5. Find and fix the mistake ---------------- */
const FIX: { wrong: string; right: string; p: PronounId; why: string; others: string[] }[] = [
  { wrong: 'My sister is ten. He is tall.', right: 'My sister is ten. She is tall.', p: 'She', why: 'my sister היא בת – צריך She ולא He.', others: ['My sister is ten. It is tall.', 'My sister is ten. They is tall.'] },
  { wrong: 'The boys are here. We are funny.', right: 'The boys are here. They are funny.', p: 'They', why: 'אני לא חלק מ-the boys – צריך They.', others: ['The boys are here. He are funny.', 'The boys are here. It are funny.'] },
  { wrong: 'This is my book. She is new.', right: 'This is my book. It is new.', p: 'It', why: 'ספר הוא חפץ – צריך It.', others: ['This is my book. He is new.', 'This is my book. They is new.'] },
  { wrong: 'Dan is my brother. She is twelve.', right: 'Dan is my brother. He is twelve.', p: 'He', why: 'Dan הוא אח (בן) – צריך He.', others: ['Dan is my brother. It is twelve.', 'Dan is my brother. We is twelve.'] },
  { wrong: 'Mom and I are at the party. They are happy.', right: 'Mom and I are at the party. We are happy.', p: 'We', why: 'Mom and I כולל אותי – צריך We.', others: ['Mom and I are at the party. You is happy.', 'Mom and I are at the party. She are happy.'] },
  { wrong: 'The cats are hungry. It are in the kitchen.', right: 'The cats are hungry. They are in the kitchen.', p: 'They', why: 'cats ברבים – צריך They.', others: ['The cats are hungry. He are in the kitchen.', 'The cats are hungry. We is in the kitchen.'] },
];

/* ---------------- 6. Pictures ---------------- */
const PICTURE: [string, PronounId, string][] = [
  ['pron-she', 'She', 'בתמונה ילדה אחת – She.'],
  ['pron-he', 'He', 'בתמונה ילד אחד – He.'],
  ['pron-they', 'They', 'בתמונה כמה ילדים, ואני לא ביניהם – They.'],
  ['pron-it', 'It', 'בתמונה כלב – It.'],
  ['pron-we', 'We', 'אני (בחולצה המסומנת) חלק מהקבוצה – We.'],
  ['pron-i', 'I', 'הילדה מצביעה על עצמה – I.'],
  ['pron-you', 'You', 'הילדה מצביעה עלייך/עליך – You.'],
];

export function buildPronounQuestions(): Question[] {
  const qs: Question[] = [];

  REPLACE.forEach(([phrase, p, ds], i) => {
    qs.push(
      pronounChoice(`pr-rep-${i}`, i < 15 ? 'replace-name' : 'replace-phrase', 'איזה כינוי גוף יכול להחליף את המילים?', phrase, p, phrase, {}, ds),
    );
  });

  FILL.forEach(([sentence, p, hint, ds], i) => {
    qs.push(
      pronounChoice(`pr-fill-${i}`, 'fill', '{בחר|בחרי|בחרו} את כינוי הגוף שמתאים למשפט.', sentence, p, sentence.split('.')[0], {
        hint,
        model: sentence.replace('___', p),
      }, ds),
    );
  });

  PRONOUNS.forEach((p, i) => {
    // English → Hebrew
    const others = PRONOUNS.filter((x) => x.id !== p.id);
    const pickOthers = [others[(i + 1) % 6], others[(i + 3) % 6], others[(i + 5) % 6]];
    qs.push({
      id: `pr-mean-${p.id}`,
      kind: 'choice',
      skill: 'pronouns',
      itemId: `pron:${p.id}`,
      mode: 'meaning-en-he',
      prompt: 'מה הפירוש של כינוי הגוף?',
      stem: p.id,
      audio: p.id,
      options: [
        { id: p.id, label: p.he, lang: 'he' },
        ...pickOthers.map((o) => ({ id: o.id, label: o.he, lang: 'he' as const, why: `${o.he} = ${o.id}. ${p.id} = ${p.he}.` })),
      ],
      correct: [p.id],
      explain: `${p.id} = ${p.he}. ${p.explainHe}`,
    });
    // Hebrew → English
    qs.push({
      id: `pr-rev-${p.id}`,
      kind: 'choice',
      skill: 'pronouns',
      itemId: `pron:${p.id}`,
      mode: 'meaning-he-en',
      prompt: `איך אומרים "${p.he}" באנגלית?`,
      options: [p, ...pickOthers].map((o) => ({
        id: o.id,
        label: o.id,
        lang: 'en' as const,
        why: o.id === p.id ? undefined : `${o.id} = ${o.he}. "${p.he}" = ${p.id}.`,
      })),
      correct: [p.id],
      explain: `${p.id} = ${p.he}.`,
    });
  });

  PICTURE.forEach(([pic, p, why], i) => {
    qs.push(
      pronounChoice(`pr-pic-${i}`, 'picture', 'איזה כינוי גוף מתאים לתמונה?', '', p, why, { picture: pic, stem: undefined, explain: why }),
    );
  });

  IN_TEXT.forEach((t, i) => {
    qs.push({
      id: `pr-text-${i}`,
      kind: 'choice',
      skill: 'pronouns',
      itemId: `pron:${t.p}`,
      mode: 'in-text',
      prompt: '{קרא|קראי|קראו} ו{ענה|עני|ענו}: למי מתייחס כינוי הגוף?',
      stem: `${t.text}\n${t.q}`,
      audio: t.text,
      options: t.options.map((o, j) => ({ id: `o${j}`, label: o, lang: 'en' as const, why: j === t.answer ? undefined : t.why })),
      correct: [`o${t.answer}`],
      explain: t.why,
    });
  });

  FIX.forEach((f, i) => {
    qs.push({
      id: `pr-fix-${i}`,
      kind: 'choice',
      skill: 'pronouns',
      itemId: `pron:${f.p}`,
      mode: 'fix',
      prompt: 'במשפט יש טעות בכינוי הגוף. {בחר|בחרי|בחרו} את המשפט המתוקן.',
      stem: f.wrong,
      options: [
        { id: 'right', label: f.right, lang: 'en' },
        ...f.others.map((o, j) => ({ id: `w${j}`, label: o, lang: 'en' as const, why: f.why })),
      ],
      correct: ['right'],
      explain: f.why,
      model: f.right,
    });
  });

  // combine with to be: choose pronoun + verb pair
  const COMBO: [string, string, PronounId, string[]][] = [
    ['My mother and I ___ happy.', 'We are', 'We', ['They are', 'I am', 'She is']],
    ['The dog ___ hungry.', 'It is', 'It', ['They are', 'We are', 'I am']],
    ['Dana ___ tired.', 'She is', 'She', ['He is', 'They are', 'It is']],
    ['The boys ___ wet.', 'They are', 'They', ['He is', 'We are', 'It is']],
  ];
  COMBO.forEach(([s, ans, p, others], i) => {
    qs.push({
      id: `pr-combo-${i}`,
      kind: 'choice',
      skill: 'pronouns',
      itemId: `pron:${p}`,
      mode: 'combo-be',
      prompt: '{החלף|החליפי|החליפו} את הנושא בכינוי גוף. מה מתאים?',
      stem: s.replace(' ___', ' ...'),
      options: [ans, ...others].map((o, j) => ({
        id: `o${j}`,
        label: `${o} ${s.split('___ ')[1]}`,
        lang: 'en' as const,
        why: j === 0 ? undefined : `${s.split(' ___')[0]} = ${p}, ועם ${p} משתמשים ב-${ans.split(' ')[1]}.`,
      })),
      correct: ['o0'],
      explain: `${s.split(' ___')[0]} = ${p}. ${p} ${ans.split(' ')[1]}.`,
    });
  });

  return qs;
}

/** Dice game faces */
export const DICE_FACES: { p: PronounId; color: string }[] = [
  { p: 'I', color: '#E8590C' },
  { p: 'He', color: '#1971C2' },
  { p: 'She', color: '#C2255C' },
  { p: 'We', color: '#2F9E44' },
  { p: 'They', color: '#7048E8' },
  { p: 'It', color: '#E67700' },
];

/** Dice game: groups / characters to pick from */
export const DICE_CHOICES: { label: string; p: PronounId; picture: string }[] = [
  { label: 'me', p: 'I', picture: 'pron-i' },
  { label: 'Dan', p: 'He', picture: 'pron-he' },
  { label: 'Maya', p: 'She', picture: 'pron-she' },
  { label: 'my friends and I', p: 'We', picture: 'pron-we' },
  { label: 'the boys', p: 'They', picture: 'pron-they' },
  { label: 'the dog', p: 'It', picture: 'pron-it' },
  { label: 'my mother', p: 'She', picture: 'pron-she' },
  { label: 'the girls', p: 'They', picture: 'pron-they' },
  { label: 'my father', p: 'He', picture: 'pron-he' },
  { label: 'Mom and I', p: 'We', picture: 'pron-we' },
  { label: 'the book', p: 'It', picture: 'pron-it' },
];
