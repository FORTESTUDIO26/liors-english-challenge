import type { BeVerb, WritingTask } from '../types';
import { ADJECTIVES } from '../data/adjectives';
import { VOCABULARY } from '../data/vocabulary';
import { normalizeEn, typoDistance } from '../utils/text';

/**
 * Local sentence checker for the structure:
 *   Subject + am/is/are (+ not) + adjective
 *
 * It checks every part separately and produces specific, kind feedback.
 * It is NOT a general English grammar checker – it only understands the
 * defined writing tasks (accepted subjects / adjectives are listed per task).
 */

export type IssueCode =
  | 'empty'
  | 'pronoun_wrong'
  | 'pronoun_missing'
  | 'pronoun_spelling'
  | 'verb_missing'
  | 'verb_agreement'
  | 'verb_spelling'
  | 'amnt'
  | 'neg_missing'
  | 'neg_extra'
  | 'neg_position'
  | 'adj_missing'
  | 'adj_wrong'
  | 'adj_unknown'
  | 'adj_spelling'
  | 'order'
  | 'capital'
  | 'period'
  | 'extra_words';

export interface CheckResult {
  /** structure correct (minor spelling / capital / period allowed) */
  ok: boolean;
  /** everything correct */
  perfect: boolean;
  issues: IssueCode[];
  /** Hebrew feedback lines (may contain gender tokens) */
  feedback: string[];
  /** exam rubric points (max 5) */
  points: { pronoun: number; verb: number; adjective: number; order: number; mechanics: number; total: number };
  /** checker could not understand the sentence – offer a self check */
  uncertain: boolean;
  parsed: { subject?: string; verb?: string; negative: boolean; adjective?: string };
}

const PRONOUNS = ['i', 'you', 'he', 'she', 'it', 'we', 'they'];
const PRONOUN_HE: Record<string, string> = { i: 'אני', you: 'אתה/את/אתם', he: 'הוא', she: 'היא', it: 'זה', we: 'אנחנו', they: 'הם/הן' };
const BE: BeVerb[] = ['am', 'is', 'are'];
const VERB_TYPOS: Record<string, BeVerb> = { ar: 'are', arr: 'are', aer: 'are', arre: 'are', iz: 'is', iss: 'is', ize: 'is', amm: 'am' };
const INTENSIFIERS = ['very', 'so', 'really', 'too'];

/** common short words that must never be accepted as a "typo" of an adjective */
const GUARD_WORDS = [
  'mad', 'bad', 'had', 'sat', 'hat', 'hot', 'cat', 'cut', 'hug', 'hut', 'odd', 'tell', 'toll', 'call', 'ball', 'fall', 'wall', 'tail',
  'bag', 'pig', 'dig', 'wig', 'fat', 'last', 'past', 'kid', 'mind', 'find', 'hand', 'sand', 'band', 'gold', 'hold', 'told', 'bold',
  'sold', 'fold', 'cool', 'cook', 'look', 'book', 'took', 'said', 'sod', 'set', 'net', 'get', 'let', 'met', 'pet', 'vet', 'jet', 'bet',
  'wed', 'wit', 'what', 'shout', 'start', 'smell', 'small', 'stall', 'stone', 'strange', 'string', 'fun', 'sun', 'run', 'bun', 'nun',
  'gun', 'kink', 'king', 'kiss', 'old', 'new', 'now', 'nice', 'fine', 'five', 'sleep', 'slim', 'seat', 'sweat', 'sheet', 'heavy',
  'busy', 'easy', 'lazy', 'hard', 'soft', 'shy', 'sorry', 'hurry', 'tall', 'tail', 'wild', 'mild', 'warm', 'worm', 'cord', 'card',
];

export function knownWords(extraAdjectives: string[] = []): Set<string> {
  const set = new Set<string>([...PRONOUNS, ...BE, 'not', ...GUARD_WORDS, ...INTENSIFIERS]);
  ADJECTIVES.forEach((a) => set.add(a.en));
  extraAdjectives.forEach((a) => set.add(a.toLowerCase()));
  VOCABULARY.forEach((w) => w.en.toLowerCase().split(' ').forEach((x) => set.add(x)));
  return set;
}

function groupOf(pronoun: string): BeVerb | null {
  if (pronoun === 'i') return 'am';
  if (pronoun === 'he' || pronoun === 'she' || pronoun === 'it') return 'is';
  if (pronoun === 'you' || pronoun === 'we' || pronoun === 'they') return 'are';
  return null;
}

function cap(s: string) {
  return s === 'i' ? 'I' : s.charAt(0).toUpperCase() + s.slice(1);
}

/** expand contractions into separate tokens */
function tokenize(sentence: string): { tokens: string[]; amnt: boolean } {
  let amnt = false;
  const words = normalizeEn(sentence)
    .replace(/[.!?,;:"]+/g, ' ')
    .split(' ')
    .filter(Boolean);
  const out: string[] = [];
  for (const w of words) {
    if (w === "amn't" || w === 'amnt') {
      amnt = true;
      out.push('am', 'not');
    } else if (w === "isn't" || w === 'isnt') out.push('is', 'not');
    else if (w === "aren't" || w === 'arent') out.push('are', 'not');
    else if (w === "i'm" || w === 'im') out.push('i', 'am');
    else if (/^(he|she|it|what|that)'s$/.test(w)) out.push(w.slice(0, -2), 'is');
    else if (/^(we|you|they)'re$/.test(w)) out.push(w.slice(0, -3), 'are');
    else if (/^[a-z]+'s$/.test(w)) out.push(w.slice(0, -2), 'is');
    else if (/^[a-z]+'re$/.test(w)) out.push(w.slice(0, -3), 'are');
    else out.push(w.replace(/'/g, ''));
  }
  return { tokens: out, amnt };
}

/** describe the spelling difference kindly */
export function spellingHint(target: string, written: string): string {
  const doubles = target.match(/(.)\1/g);
  if (doubles) {
    for (const d of doubles) {
      if (!written.includes(d)) return `במילה ${target} יש שתי אותיות ${d[0]}.`;
    }
  }
  return `הכתיב הנכון: ${target}.`;
}

function fuzzyAllowed(target: string, written: string, known: Set<string>): boolean {
  if (known.has(written)) return false; // a real, different word – never accept
  if (written.length < 2) return false;
  const len = target.length;
  const allowance = len <= 2 ? 0 : len <= 5 ? 1 : 2;
  if (allowance === 0) return false;
  if (len <= 4 && written[0] !== target[0]) return false;
  return typoDistance(target, written) <= allowance;
}

export function checkSentence(input: string, task: WritingTask, extraAdjectives: string[] = []): CheckResult {
  const issues: IssueCode[] = [];
  const feedback: string[] = [];
  const known = knownWords(extraAdjectives);
  const raw = input.replace(/\s+/g, ' ').trim();
  const result = (partial: Partial<CheckResult>): CheckResult => ({
    ok: false,
    perfect: false,
    issues,
    feedback,
    points: { pronoun: 0, verb: 0, adjective: 0, order: 0, mechanics: 0, total: 0 },
    uncertain: false,
    parsed: { negative: false },
    ...partial,
  });

  if (!raw) {
    issues.push('empty');
    feedback.push('עוד לא כתבת משפט. נסו לכתוב: מי? + am / is / are + תיאור.');
    return result({});
  }

  const { tokens, amnt } = tokenize(raw);
  const subjects = task.subjects.map((s) => s.toLowerCase());
  const adjectives = task.adjectives.map((a) => a.toLowerCase());

  /* ---------- 1. subject ---------- */
  let subjEnd = -1; // index after subject tokens
  let subjStart = -1;
  let subject: string | undefined;
  let subjectOk = false;
  let subjectSpelling = false;
  let writtenPronoun: string | null = null;

  const matchAt = (start: number) => {
    for (const s of subjects.slice().sort((a, b) => b.split(' ').length - a.split(' ').length)) {
      const parts = s.split(' ');
      if (parts.every((p, i) => tokens[start + i] === p)) return s;
    }
    return null;
  };
  const atStart = matchAt(0);
  if (atStart) {
    subject = atStart;
    subjStart = 0;
    subjEnd = atStart.split(' ').length;
    subjectOk = true;
  } else {
    const first = tokens[0];
    const fuzzy = subjects.find((s) => !s.includes(' ') && s.length >= 3 && fuzzyAllowed(s, first, known));
    if (fuzzy) {
      subject = fuzzy;
      subjStart = 0;
      subjEnd = 1;
      subjectOk = true;
      subjectSpelling = true;
    } else {
      // correct subject somewhere else (word order problem)?
      for (let i = 1; i < tokens.length; i++) {
        const m = matchAt(i);
        if (m) {
          subject = m;
          subjStart = i;
          subjEnd = i + m.split(' ').length;
          subjectOk = true;
          break;
        }
      }
      if (!subjectOk) {
        // a different pronoun / noun phrase before the verb
        const vIdx = tokens.findIndex((t) => BE.includes(t as BeVerb));
        const before = vIdx > 0 ? tokens.slice(0, vIdx) : PRONOUNS.includes(tokens[0]) ? [tokens[0]] : [];
        if (before.length) {
          subject = before.join(' ');
          subjStart = 0;
          subjEnd = before.length;
          if (before.length === 1 && PRONOUNS.includes(before[0])) writtenPronoun = before[0];
        }
      }
    }
  }
  const expectedPronoun = subjects.find((s) => PRONOUNS.includes(s)) ?? subjects[0];

  /* ---------- 2. verb ---------- */
  let verbIdx = tokens.findIndex((t, i) => i >= Math.max(0, subjEnd) && BE.includes(t as BeVerb));
  if (verbIdx < 0) verbIdx = tokens.findIndex((t) => BE.includes(t as BeVerb));
  let verb: BeVerb | undefined = verbIdx >= 0 ? (tokens[verbIdx] as BeVerb) : undefined;
  let verbSpelling = false;
  if (!verb) {
    const typoIdx = tokens.findIndex((t) => VERB_TYPOS[t]);
    if (typoIdx >= 0) {
      verbIdx = typoIdx;
      verb = VERB_TYPOS[tokens[typoIdx]];
      verbSpelling = true;
    }
  }

  /* ---------- 3. negation ---------- */
  const notIdx = tokens.indexOf('not');
  const negative = notIdx >= 0;

  /* ---------- 4. adjective ---------- */
  const used = new Set<number>();
  for (let i = subjStart; i >= 0 && i < subjEnd; i++) used.add(i);
  if (verbIdx >= 0) used.add(verbIdx);
  if (notIdx >= 0) used.add(notIdx);
  let adjIdx = tokens.findIndex((t, i) => !used.has(i) && adjectives.includes(t));
  let adjective: string | undefined = adjIdx >= 0 ? tokens[adjIdx] : undefined;
  let adjSpelling = false;
  let adjWrong: string | undefined;
  let adjUnknown: string | undefined;
  if (!adjective) {
    for (let i = 0; i < tokens.length; i++) {
      if (used.has(i) || INTENSIFIERS.includes(tokens[i])) continue;
      const match = adjectives.find((a) => fuzzyAllowed(a, tokens[i], known));
      if (match) {
        adjIdx = i;
        adjective = match;
        adjSpelling = true;
        break;
      }
    }
  }
  const leftovers = tokens.filter((t, i) => !used.has(i) && i !== adjIdx && !INTENSIFIERS.includes(t));
  if (!adjective) {
    const knownAdj = leftovers.find((t) => known.has(t) && !PRONOUNS.includes(t));
    if (knownAdj) {
      adjWrong = knownAdj;
      adjIdx = tokens.indexOf(knownAdj);
    } else if (leftovers.length) {
      adjUnknown = leftovers[leftovers.length - 1];
      adjIdx = tokens.lastIndexOf(adjUnknown);
    }
  }

  /* ---------- evaluate ---------- */
  const verbExpected = task.verb;
  const pronounForAgreement = subjectOk ? expectedPronoun : writtenPronoun;
  const writtenGroup = pronounForAgreement ? groupOf(pronounForAgreement) : null;

  // subject
  if (!subjectOk) {
    if (subject) {
      issues.push('pronoun_wrong');
      const exp = cap(expectedPronoun);
      feedback.push(
        PRONOUN_HE[expectedPronoun]
          ? `כינוי הגוף לא מתאים. "${PRONOUN_HE[expectedPronoun]}" באנגלית זה ${exp}.`
          : `הנושא של המשפט צריך להיות ${exp}.`,
      );
    } else {
      issues.push('pronoun_missing');
      feedback.push(`חסר כינוי גוף בתחילת המשפט. {התחל|התחילי|התחילו} ב-${cap(expectedPronoun)}.`);
    }
  }

  // verb
  let verbAgrees = false;
  if (!verb) {
    issues.push('verb_missing');
    feedback.push(
      `חסר פועל בין כינוי הגוף למילת התיאור. באנגלית צריך להוסיף am / is / are: ${task.model}`,
    );
  } else {
    const agreesExpected = verb === verbExpected;
    const agreesWritten = !subjectOk && writtenGroup === verb; // no double penalty
    verbAgrees = agreesExpected || agreesWritten;
    if (!agreesExpected && !agreesWritten) {
      issues.push('verb_agreement');
      const p = cap(subjectOk ? (subject ?? expectedPronoun) : expectedPronoun);
      const grp = verbExpected === 'am' ? 'I' : verbExpected === 'is' ? 'He, She, It' : 'You, We, They';
      feedback.push(
        verbExpected === 'am'
          ? `עם I משתמשים תמיד ב-am. לכן: ${task.model}`
          : `${p} שייך לקבוצה של ${grp}. לכן הפועל המתאים הוא ${verbExpected}.`,
      );
    }
    if (verbSpelling) issues.push('verb_spelling');
  }
  if (amnt) {
    issues.push('amnt');
    feedback.push("באנגלית לא אומרים amn't. כותבים I am not או בקיצור I'm not.");
  }

  // negation
  let negOk = true;
  if (task.negative && !negative) {
    negOk = false;
    issues.push('neg_missing');
    feedback.push(`המשפט צריך להיות שלילי ("לא"). {הוסף|הוסיפי|הוסיפו} not אחרי ${verbExpected}.`);
  } else if (!task.negative && negative) {
    negOk = false;
    issues.push('neg_extra');
    feedback.push('המשפט המבוקש חיובי – אין צורך במילה not.');
  }
  let negPositionBad = false;
  if (negative && verbIdx >= 0 && notIdx !== verbIdx + 1) {
    negPositionBad = true;
    issues.push('neg_position');
    feedback.push(`המילה not באה מיד אחרי הפועל: ${verbExpected} not.`);
  }

  // adjective
  let adjOk = false;
  if (adjective) {
    adjOk = true;
    if (adjSpelling) {
      issues.push('adj_spelling');
      const written = tokens[adjIdx];
      const good: string[] = [];
      if (subjectOk) good.push(cap(subject ?? expectedPronoun));
      if (verb && verbAgrees && !verbSpelling) good.push(verb);
      feedback.push(
        `${good.length ? `{בחרת|בחרת|בחרתם} נכון את ${good.join(' ואת ')}! ` : ''}{שים|שימי|שימו} לב לאיות של ${adjective}. ${spellingHint(adjective, written)}`,
      );
    }
  } else if (adjWrong) {
    issues.push('adj_wrong');
    const a = ADJECTIVES.find((x) => x.en === adjectives[0]);
    feedback.push(`מילת התיאור לא מתאימה. ${a ? `"${a.he}" באנגלית זה ${adjectives[0]}.` : `המילה המבוקשת: ${adjectives[0]}.`}`);
  } else if (adjUnknown) {
    issues.push('adj_unknown');
    feedback.push(`לא {הצלחתי|הצלחתי|הצלחתי} לזהות את המילה "${adjUnknown}". {בדוק|בדקי|בדקו} את מילת התיאור.`);
  } else {
    issues.push('adj_missing');
    feedback.push('חסרה מילת תיאור בסוף המשפט (למשל happy, tired).');
  }

  // order: subject → verb → (not) → adjective
  const positions = [subjectOk || subject ? subjStart : -1, verbIdx, adjIdx].filter((x) => x >= 0);
  let orderOk = positions.length >= 2 && positions.every((v, i) => i === 0 || v > positions[i - 1]);
  if (subjectOk && subjStart !== 0) orderOk = false;
  if (negPositionBad) orderOk = false;
  if (!orderOk && positions.length >= 2) {
    issues.push('order');
    feedback.push('סדר המילים לא נכון. הסדר באנגלית: מי? → am / is / are → (not) → תיאור.');
  }

  // extra words (not wrong, but mention)
  const extras = tokens.filter((t, i) => i !== adjIdx && !used.has(i) && !INTENSIFIERS.includes(t));
  if (adjective && extras.length && !adjWrong && !adjUnknown) issues.push('extra_words');

  // mechanics
  const firstChar = raw.charAt(0);
  const capitalOk = /[A-Z]/.test(firstChar) && !/\bi\b/.test(raw.replace(/^i\b/, 'I'));
  const periodOk = /[.!]$/.test(raw);
  if (!capitalOk) issues.push('capital');
  if (!periodOk) issues.push('period');

  const structureOk = subjectOk && !!verb && verbAgrees && verb === verbExpected && negOk && adjOk && orderOk && !amnt;
  const mechanicsIssues = [!capitalOk, !periodOk, subjectSpelling, verbSpelling, adjSpelling].filter(Boolean).length;

  if (structureOk && (!capitalOk || !periodOk)) {
    const parts: string[] = [];
    if (!capitalOk) parts.push('משפט באנגלית מתחיל באות גדולה');
    if (!periodOk) parts.push('מסתיים בנקודה');
    feedback.push(`מבנה המשפט נכון! תזכורת קטנה: ${parts.join(' ו')}.`);
  }
  if (subjectSpelling) feedback.push(`{שים|שימי|שימו} לב לאיות של ${cap(subject!)}.`);
  if (verbSpelling && verbAgrees) feedback.push(`{שים|שימי|שימו} לב לאיות של הפועל: ${verb}.`);

  /* ---------- exam rubric (max 5) ---------- */
  const points = {
    pronoun: subjectOk ? 1 : 0,
    verb: verb && verbAgrees ? (negOk && !amnt ? 1.5 : 0.75) : 0,
    adjective: adjOk ? 1 : 0,
    order: orderOk ? 1 : 0,
    mechanics: mechanicsIssues === 0 ? 0.5 : mechanicsIssues === 1 ? 0.25 : 0,
    total: 0,
  };
  points.total = points.pronoun + points.verb + points.adjective + points.order + points.mechanics;

  return {
    ok: structureOk,
    perfect: structureOk && mechanicsIssues === 0,
    issues,
    feedback,
    points,
    uncertain: !structureOk && !!adjUnknown && subjectOk && !!verb,
    parsed: { subject, verb, negative, adjective },
  };
}
