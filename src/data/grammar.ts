import type { BeVerb, ChoiceOption, OrderQuestion, Question } from '../types';

/* ------------------------------------------------------------------ */
/*  The verb TO BE – affirmative & negative (+ contractions)           */
/* ------------------------------------------------------------------ */

export const BE_GROUPS: { verb: BeVerb; pronouns: string[]; color: string; symbol: string }[] = [
  { verb: 'am', pronouns: ['I'], color: 'am', symbol: '●' },
  { verb: 'is', pronouns: ['He', 'She', 'It'], color: 'is', symbol: '▲' },
  { verb: 'are', pronouns: ['You', 'We', 'They'], color: 'are', symbol: '■' },
];

export const AFFIRMATIVE_TABLE = [
  'I am happy.',
  'You are happy.',
  'He is happy.',
  'She is happy.',
  'It is small.',
  'We are happy.',
  'They are happy.',
];

export const NEGATIVE_TABLE = [
  'I am not tired.',
  'He is not hungry.',
  'She is not cold.',
  'It is not big.',
  'We are not ready.',
  'You are not sad.',
  'They are not wet.',
];

export const CONTRACTIONS: [string, string][] = [
  ["I'm", 'I am'],
  ["He's", 'He is'],
  ["She's", 'She is'],
  ["It's", 'It is'],
  ["We're", 'We are'],
  ["You're", 'You are'],
  ["They're", 'They are'],
  ["isn't", 'is not'],
  ["aren't", 'are not'],
  ["I'm not", 'I am not'],
];

type P = 'I' | 'You' | 'He' | 'She' | 'It' | 'We' | 'They';

export function beFor(p: P): BeVerb {
  if (p === 'I') return 'am';
  if (p === 'He' || p === 'She' || p === 'It') return 'is';
  return 'are';
}

/** Hebrew explanation of which verb fits the subject */
export function verbReason(subject: string, p: P, verb: BeVerb): string {
  const lead = subject === p ? `${p}` : `${subject} = ${p}`;
  if (verb === 'am') return `${lead}. עם I משתמשים תמיד ב-am.`;
  if (verb === 'is') return `${lead}. ${p} שייך לקבוצה של He, She, It – לכן הפועל המתאים הוא is.`;
  const he = p === 'They' ? ' (הם או הן)' : p === 'We' ? ' (אנחנו)' : p === 'You' ? ' (אתה, את, אתם)' : '';
  return `${lead}${he}. עם ${p} משתמשים ב-are – הקבוצה של You, We, They.`;
}

// [subject, pronoun, rest]
const AFF: [string, P, string][] = [
  ['I', 'I', 'tired.'],
  ['She', 'She', 'happy.'],
  ['They', 'They', 'hungry.'],
  ['We', 'We', 'ready.'],
  ['The dog', 'It', 'small.'],
  ['The girls', 'They', 'funny.'],
  ['My mother and I', 'We', 'happy.'],
  ['He', 'He', 'cold.'],
  ['You', 'You', 'my friend.'],
  ['It', 'It', 'big.'],
  ['Dan', 'He', 'wet.'],
  ['Maya and Dana', 'They', 'thirsty.'],
  ['The flat', 'It', 'new.'],
  ['My brother', 'He', 'tall.'],
  ['The students', 'They', 'in the classroom.'],
  ['I', 'I', 'ten years old.'],
  ['My grandma', 'She', 'kind.'],
  ['The candy', 'It', 'sweet.'],
  ['Tom and I', 'We', 'friends.'],
  ['You', 'You', 'tired.'],
  ['The cake', 'It', 'ready.'],
  ['The children', 'They', 'outside.'],
  ['My father', 'He', 'strong.'],
  ['The piano', 'It', 'old.'],
];

const NEG_FILL: [string, P, string][] = [
  ['She', 'She', 'cold.'],
  ['I', 'I', 'hungry.'],
  ['They', 'They', 'wet.'],
  ['The cat', 'It', 'big.'],
  ['We', 'We', 'tired.'],
  ['My brother', 'He', 'sad.'],
  ['The boys', 'They', 'ready.'],
  ['You', 'You', 'late.'],
];

const NEG_TRANSFORM: [string, P, string][] = [
  ['He', 'He', 'hungry.'],
  ['She', 'She', 'happy.'],
  ['I', 'I', 'tired.'],
  ['They', 'They', 'funny.'],
  ['It', 'It', 'cold.'],
  ['We', 'We', 'wet.'],
  ['You', 'You', 'sad.'],
  ['The building', 'It', 'tall.'],
  ['My sister', 'She', 'angry.'],
  ['The students', 'They', 'outside.'],
  ['Dan and I', 'We', 'thirsty.'],
  ['The sofa', 'It', 'new.'],
];

// short negative form choice: [subject, p, rest, hebrew]
const NEG_SHORT: [string, P, string, string][] = [
  ['They', 'They', 'wet.', 'הם לא רטובים.'],
  ['She', 'She', 'tired.', 'היא לא עייפה.'],
  ['I', 'I', 'tired.', 'אני לא עייף/ה.'],
  ['We', 'We', 'hungry.', 'אנחנו לא רעבים.'],
  ['He', 'He', 'sad.', 'הוא לא עצוב.'],
  ['The dog', 'It', 'small.', 'הכלב לא קטן.'],
  ['You', 'You', 'late.', 'את/ה לא מאחר/ת.'],
  ['The girls', 'They', 'angry.', 'הבנות לא כועסות.'],
];

const NEG_ORDER: string[][] = [
  ['We', 'are', 'not', 'ready.'],
  ['She', 'is', 'not', 'hungry.'],
  ['I', 'am', 'not', 'tired.'],
  ['They', 'are', 'not', 'cold.'],
];

const AFF_ORDER: string[][] = [
  ['They', 'are', 'funny.'],
  ['I', 'am', 'happy.'],
  ['He', 'is', 'tall.'],
  ['The', 'girls', 'are', 'wet.'],
];

const AFF_CHOOSE: [string, P, string][] = [
  ['She', 'She', 'happy.'],
  ['We', 'We', 'hungry.'],
  ['I', 'I', 'ready.'],
  ['The books', 'They', 'new.'],
];

const FIX: [string, P, string, BeVerb, boolean][] = [
  // [subject, p, rest, wrongVerb, negative]
  ['She', 'She', 'happy.', 'are', false],
  ['They', 'They', 'hungry.', 'is', false],
  ['I', 'I', 'tired.', 'is', false],
  ['He', 'He', 'cold.', 'am', true],
  ['We', 'We', 'ready.', 'is', true],
  ['The dog', 'It', 'wet.', 'are', false],
];

const NEG_TO_AFF: [string, P, string][] = [
  ['They', 'They', 'sad.'],
  ['I', 'I', 'hungry.'],
  ['She', 'She', 'tired.'],
  ['The flat', 'It', 'big.'],
];

const PICTURE_SENT: [string, string, string[]][] = [
  ['kid-she-happy', 'She is happy.', ['She are happy.', 'He is happy.', 'She is sad.']],
  ['kid-they-wet', 'They are wet.', ['They is wet.', 'We are wet.', 'They are hungry.']],
  ['kid-he-tired', 'He is tired.', ['He are tired.', 'She is tired.', 'He is happy.']],
  ['kid-i-hungry', 'I am hungry.', ['I is hungry.', 'I are hungry.', 'I am cold.']],
];

const HEB_TO_EN: [string, string, string[], string][] = [
  ['היא לא רעבה.', 'She is not hungry.', ['She is hungry.', 'She not is hungry.', 'She are not hungry.'], 'tobe:neg:is'],
  ['אנחנו שמחים.', 'We are happy.', ['We is happy.', 'We are not happy.', 'They are happy.'], 'tobe:aff:are'],
  ['אני לא עייף.', 'I am not tired.', ['I is not tired.', 'I am tired.', 'I not am tired.'], 'tobe:neg:am'],
  ['הם לא עייפים.', 'They are not tired.', ['They is not tired.', 'They are tired.', 'They not tired.'], 'tobe:neg:are'],
];

function verbOptions(subject: string, p: P, correct: BeVerb, negative = false): ChoiceOption[] {
  return (['am', 'is', 'are'] as BeVerb[]).map((v) => ({
    id: v,
    label: v,
    lang: 'en' as const,
    why: v === correct ? undefined : verbReason(subject, p, correct) + (negative ? ' ב-not לא משנים את הפועל – רק מוסיפים not אחריו.' : ''),
  }));
}

function capFirst(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function buildGrammarQuestions(): Question[] {
  const qs: Question[] = [];

  /* ---------- AFFIRMATIVE (32) ---------- */
  AFF.forEach(([s, p, rest], i) => {
    const v = beFor(p);
    qs.push({
      id: `be-aff-${i}`,
      kind: 'choice',
      skill: 'tobe',
      itemId: `tobe:aff:${v}`,
      mode: 'fill',
      prompt: '{בחר|בחרי|בחרו} את הפועל המתאים: am / is / are',
      stem: `${s} ___ ${rest}`,
      options: verbOptions(s, p, v),
      correct: [v],
      layout: 'grid',
      hint: s === p ? `${p} שייך לקבוצה של ${v === 'am' ? 'I' : v === 'is' ? 'He, She, It' : 'You, We, They'}.` : `${s} – אפשר להחליף ב-${p}.`,
      explain: verbReason(s, p, v),
      model: `${s} ${v} ${rest}`,
    });
  });
  AFF_CHOOSE.forEach(([s, p, rest], i) => {
    const v = beFor(p);
    const wrong = (['am', 'is', 'are'] as BeVerb[]).filter((x) => x !== v);
    qs.push({
      id: `be-affc-${i}`,
      kind: 'choice',
      skill: 'tobe',
      itemId: `tobe:aff:${v}`,
      mode: 'choose-sentence',
      prompt: '{בחר|בחרי|בחרו} את המשפט הנכון.',
      options: [
        { id: 'ok', label: `${s} ${v} ${rest}`, lang: 'en' },
        ...wrong.map((w) => ({ id: w, label: `${s} ${w} ${rest}`, lang: 'en' as const, why: verbReason(s, p, v) })),
      ],
      correct: ['ok'],
      explain: verbReason(s, p, v),
    });
  });
  AFF_ORDER.forEach((tokens, i) => {
    const v = tokens.find((t) => ['am', 'is', 'are'].includes(t)) as BeVerb;
    qs.push(orderQ(`be-affo-${i}`, `tobe:aff:${v}`, tokens));
  });

  /* ---------- NEGATIVE (32) ---------- */
  NEG_FILL.forEach(([s, p, rest], i) => {
    const v = beFor(p);
    qs.push({
      id: `be-negf-${i}`,
      kind: 'choice',
      skill: 'tobe',
      itemId: `tobe:neg:${v}`,
      mode: 'neg-fill',
      prompt: '{השלם|השלימי|השלימו} את המשפט השלילי.',
      stem: `${s} ___ not ${rest}`,
      options: verbOptions(s, p, v, true),
      correct: [v],
      layout: 'grid',
      explain: `${verbReason(s, p, v)} במשפט שלילי: ${v} + not.`,
      model: `${s} ${v} not ${rest}`,
    });
  });
  NEG_TRANSFORM.forEach(([s, p, rest], i) => {
    const v = beFor(p);
    const wrongV = v === 'are' ? 'is' : 'are';
    qs.push({
      id: `be-negt-${i}`,
      kind: 'choice',
      skill: 'tobe',
      itemId: `tobe:neg:${v}`,
      mode: 'make-negative',
      prompt: '{הפוך|הפכי|הפכו} את המשפט לשלילי. איזה משפט נכון?',
      stem: `${s} ${v} ${rest}`,
      options: [
        { id: 'ok', label: `${s} ${v} not ${rest}`, lang: 'en' },
        { id: 'before', label: `${s} not ${v} ${rest}`, lang: 'en', why: `המילה not באה אחרי ${v}, לא לפניו.` },
        { id: 'end', label: `${s} ${v} ${rest.replace('.', '')} not.`, lang: 'en', why: `not לא בא בסוף המשפט. מוסיפים not מיד אחרי ${v}.` },
        { id: 'verb', label: `${s} ${wrongV} not ${rest}`, lang: 'en', why: `הפועל לא משתנה במשפט שלילי. ${verbReason(s, p, v)}` },
      ],
      correct: ['ok'],
      explain: `כדי להפוך משפט לשלילי מוסיפים not אחרי ${v}.`,
      model: `${s} ${v} not ${rest}`,
    });
  });
  NEG_SHORT.forEach(([s, p, rest, he], i) => {
    const v = beFor(p);
    const correct = v === 'am' ? "'m not" : v === 'is' ? "isn't" : "aren't";
    const opts: ChoiceOption[] =
      v === 'am'
        ? [
            { id: 'ok', label: `I'm not ${rest}`, lang: 'en' },
            { id: 'amnt', label: `I amn't ${rest}`, lang: 'en', why: 'באנגלית שלנו לא אומרים amn\'t. הקיצור הנכון: I\'m not.' },
            { id: 'isnt', label: `I isn't ${rest}`, lang: 'en', why: 'עם I משתמשים ב-am, ולכן: I\'m not.' },
          ]
        : [
            { id: 'ok', label: `${s} ${correct} ${rest}`, lang: 'en' },
            {
              id: 'other',
              label: `${s} ${v === 'is' ? "aren't" : "isn't"} ${rest}`,
              lang: 'en',
              why: `${verbReason(s, p, v)} ${v} not = ${correct}.`,
            },
            { id: 'not', label: `${s} not ${rest}`, lang: 'en', why: `חסר הפועל! צריך ${v} not או בקיצור ${correct}.` },
          ];
    qs.push({
      id: `be-negs-${i}`,
      kind: 'choice',
      skill: 'tobe',
      itemId: `tobe:neg:${v}`,
      mode: 'neg-short',
      prompt: `איך כותבים בקיצור: "${he}"`,
      options: opts,
      correct: ['ok'],
      explain: v === 'am' ? "I am not = I'm not" : `${v} not = ${correct}`,
    });
  });
  NEG_ORDER.forEach((tokens, i) => {
    const v = tokens[1] as BeVerb;
    qs.push(orderQ(`be-nego-${i}`, `tobe:neg:${v}`, tokens));
  });

  /* ---------- COMBINED (24) ---------- */
  FIX.forEach(([s, p, rest, wrongV, neg], i) => {
    const v = beFor(p);
    const n = neg ? 'not ' : '';
    const others = (['am', 'is', 'are'] as BeVerb[]).filter((x) => x !== v && x !== wrongV);
    qs.push({
      id: `be-fix-${i}`,
      kind: 'choice',
      skill: 'tobe',
      itemId: `tobe:${neg ? 'neg' : 'aff'}:${v}`,
      mode: 'fix',
      prompt: 'יש טעות במשפט. {בחר|בחרי|בחרו} את המשפט המתוקן.',
      stem: `${s} ${wrongV} ${n}${rest}`,
      options: [
        { id: 'ok', label: `${s} ${v} ${n}${rest}`, lang: 'en' },
        { id: 'same', label: `${s} ${wrongV} ${n}${rest}`, lang: 'en', why: `זה בדיוק המשפט עם הטעות. ${verbReason(s, p, v)}` },
        ...others.map((o) => ({ id: o, label: `${s} ${o} ${n}${rest}`, lang: 'en' as const, why: verbReason(s, p, v) })),
      ],
      correct: ['ok'],
      explain: verbReason(s, p, v),
      model: `${s} ${v} ${n}${rest}`,
    });
  });
  NEG_TO_AFF.forEach(([s, p, rest], i) => {
    const v = beFor(p);
    qs.push({
      id: `be-n2a-${i}`,
      kind: 'choice',
      skill: 'tobe',
      itemId: `tobe:aff:${v}`,
      mode: 'make-positive',
      prompt: '{הפוך|הפכי|הפכו} את המשפט לחיובי (בלי not).',
      stem: `${s} ${v} not ${rest}`,
      options: [
        { id: 'ok', label: `${s} ${v} ${rest}`, lang: 'en' },
        { id: 'not', label: `${s} not ${rest}`, lang: 'en', why: `במשפט חיובי מורידים את not ומשאירים את ${v}.` },
        { id: 'noverb', label: `${s} ${rest}`, lang: 'en', why: `חסר הפועל ${v}! מורידים רק את not.` },
      ],
      correct: ['ok'],
      explain: `${s} ${v} not ${rest} → ${s} ${v} ${rest}`,
    });
  });
  CONTRACTIONS.slice(0, 6).forEach(([short, long], i) => {
    const pool = CONTRACTIONS.map((c) => c[1]).filter((x) => x !== long);
    const others = [pool[(i + 1) % pool.length], pool[(i + 3) % pool.length], pool[(i + 5) % pool.length]];
    const p = long.split(' ')[0] as P;
    const v = beFor(p);
    qs.push({
      id: `be-contr-${i}`,
      kind: 'choice',
      skill: 'tobe',
      itemId: 'tobe:contr',
      mode: 'contraction',
      prompt: 'מה הצורה המלאה של הקיצור?',
      stem: short,
      options: [
        { id: 'ok', label: long, lang: 'en' },
        ...others.map((o, j) => ({ id: `w${j}`, label: o, lang: 'en' as const, why: `${short} = ${long}. הגרש (') מחליף את האות שנעלמה.` })),
      ],
      correct: ['ok'],
      explain: `${short} = ${long} (${v}).`,
    });
  });
  PICTURE_SENT.forEach(([pic, right, wrongs], i) => {
    const p = right.split(' ')[0] as P;
    const v = beFor(p);
    qs.push({
      id: `be-pic-${i}`,
      kind: 'choice',
      skill: 'tobe',
      itemId: `tobe:aff:${v}`,
      mode: 'picture',
      prompt: 'איזה משפט מתאר את התמונה?',
      picture: pic,
      options: [
        { id: 'ok', label: right, lang: 'en' },
        ...wrongs.map((w, j) => ({
          id: `w${j}`,
          label: w,
          lang: 'en' as const,
          why: w.split(' ')[1] !== v ? verbReason(p, p, v) : w.split(' ')[0] !== p ? 'שימו לב מי מופיע בתמונה – כינוי הגוף לא מתאים.' : 'מילת התיאור לא מתאימה למה שרואים בתמונה.',
        })),
      ],
      correct: ['ok'],
      explain: `בתמונה: ${right}`,
    });
  });
  HEB_TO_EN.forEach(([he, right, wrongs, item], i) => {
    qs.push({
      id: `be-he-${i}`,
      kind: 'choice',
      skill: 'tobe',
      itemId: item,
      mode: 'translate',
      prompt: `איך אומרים באנגלית: "${he}"`,
      options: [
        { id: 'ok', label: right, lang: 'en' },
        ...wrongs.map((w, j) => ({
          id: `w${j}`,
          label: w,
          lang: 'en' as const,
          why: describeWrongSentence(w, right),
        })),
      ],
      correct: ['ok'],
      explain: `המשפט הנכון: ${right}`,
    });
  });

  return qs;
}

function describeWrongSentence(wrong: string, right: string): string {
  const w = wrong.split(' ');
  const r = right.split(' ');
  if (w[0] !== r[0]) return `כינוי הגוף לא מתאים. במשפט הזה צריך ${r[0]}.`;
  const rNeg = r.includes('not');
  const wNeg = wrong.includes('not');
  if (rNeg && !wNeg) return 'חסרה המילה not – המשפט בעברית שלילי ("לא").';
  if (!rNeg && wNeg) return 'המשפט בעברית חיובי – אין צורך ב-not.';
  if (w[1] === 'not') return 'not בא אחרי הפועל: am not / is not / are not.';
  if (!['am', 'is', 'are'].includes(w[1])) return 'חסר הפועל am / is / are.';
  return verbReason(r[0], r[0] as P, r[1] as BeVerb);
}

function orderQ(id: string, itemId: string, tokens: string[]): OrderQuestion {
  return {
    id,
    kind: 'order',
    skill: 'tobe',
    itemId,
    mode: itemId.includes(':neg:') ? 'neg-order' : 'order',
    prompt: '{סדר|סדרי|סדרו} את המילים למשפט נכון.',
    tokens,
    answers: [tokens],
    explain: 'סדר המילים: מי? → am / is / are → (not) → תיאור.',
    model: tokens.join(' '),
  };
}

/** Enrichment only (not on the test): short questions & answers */
export const ENRICHMENT_QA: { q: string; a: string; he: string }[] = [
  { q: 'Is she happy?', a: 'Yes, she is.', he: 'האם היא שמחה? כן.' },
  { q: 'Are they hungry?', a: "No, they aren't.", he: 'האם הם רעבים? לא.' },
  { q: 'Am I late?', a: "No, you aren't.", he: 'האם אני מאחר/ת? לא.' },
  { q: 'Is it cold?', a: 'Yes, it is.', he: 'האם קר? כן.' },
  { q: 'Are you ready?', a: 'Yes, I am.', he: 'האם את/ה מוכן/ה? כן.' },
  { q: 'Is he tired?', a: "No, he isn't.", he: 'האם הוא עייף? לא.' },
];

export { capFirst };
