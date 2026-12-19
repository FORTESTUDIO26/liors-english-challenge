import type { TypeQuestion, WritingTask } from '../types';
import { ADJECTIVES } from '../data/adjectives';
import { LISTENING_BY_ID } from '../data/listening';
import { READING_BY_ID } from '../data/reading';
import { knownWords } from './writingChecker';
import { seeded, shuffle } from '../utils/text';

/**
 * "Word bank" for every place where the learner has to type English.
 * The bank always holds the correct words AND believable wrong ones
 * (wrong verb, wrong pronoun, misspellings, a missing/extra "not"),
 * so choosing from it still needs thinking – it is never a give-away.
 */

export interface BankChip {
  id: string;
  text: string;
}

function hash(s: string): number {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

const VOWEL_SWAP: Record<string, string> = { a: 'e', e: 'a', i: 'e', o: 'u', u: 'o', y: 'i' };

/** believable misspellings of a word that are not real words */
export function misspellings(word: string, n: number, rnd: () => number = seeded(hash(word))): string[] {
  const w = word.toLowerCase();
  const out = new Set<string>();
  const first: string[] = [];
  const real = knownWords();
  const ok = (s: string) => !!s && s !== w && !real.has(s) && /^[a-z' ]+$/.test(s);
  const add = (s: string) => {
    if (ok(s)) out.add(s);
  };
  // 1. a double letter written once (happy → hapy) – the most common mistake, always offered
  for (let i = 0; i < w.length - 1; i++) if (w[i] === w[i + 1] && /[a-z]/.test(w[i]) && ok(w.slice(0, i) + w.slice(i + 1))) first.push(w.slice(0, i) + w.slice(i + 1));
  // 2. a single consonant written twice (tired → tirred)
  for (let i = 1; i < w.length - 1; i++)
    if (/[bcdfglmnprst]/.test(w[i]) && w[i] !== w[i - 1] && w[i] !== w[i + 1]) add(w.slice(0, i + 1) + w.slice(i));
  // 3. a vowel changed (hungry → hangry)
  for (let i = 0; i < w.length; i++) if (VOWEL_SWAP[w[i]] && i > 0) add(w.slice(0, i) + VOWEL_SWAP[w[i]] + w.slice(i + 1));
  // 4. two neighbouring letters swapped (friend → freind)
  for (let i = 1; i < w.length - 2; i++) if (w[i] !== w[i + 1] && w[i + 1] !== ' ' && w[i] !== ' ') add(w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2));
  const list = [...new Set([...first.slice(0, 1), ...shuffle([...out].filter((x) => !first.includes(x)), rnd)])].slice(0, n);
  // keep the original capitalisation style
  return word[0] === word[0].toUpperCase() ? list.map((s) => s[0].toUpperCase() + s.slice(1)) : list;
}

const PRONOUNS = ['I', 'You', 'He', 'She', 'It', 'We', 'They'];
const BE = ['am', 'is', 'are'];

function cap(s: string) {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}

/** split a model sentence into chips: words and the final full stop */
export function sentenceTokens(model: string): string[] {
  const m = /^(.*?)([.!?])?$/.exec(model.trim())!;
  const words = m[1].split(/\s+/).filter(Boolean);
  return m[2] ? [...words, m[2]] : words;
}

/** word bank for a "Pronoun + am/is/are (+not) + adjective" sentence */
export function sentenceBank(task: WritingTask, seedKey = task.id): BankChip[] {
  const rnd = seeded(hash(seedKey));
  const right = sentenceTokens(task.model);
  const subject = right[0];
  const adj = task.adjectives.find((a) => task.model.toLowerCase().includes(a)) ?? task.adjectives[0];
  const wrong: string[] = [];
  // a verb that does not agree with the subject
  wrong.push(...shuffle(BE.filter((b) => b !== task.verb), rnd).slice(0, task.verb === 'am' ? 2 : 1));
  // another pronoun that does not fit
  const otherPron = shuffle(
    PRONOUNS.filter((p) => !task.subjects.includes(p.toLowerCase()) && p.toLowerCase() !== subject.toLowerCase()),
    rnd,
  )[0];
  wrong.push(otherPron);
  // a misspelled adjective and another adjective
  wrong.push(...misspellings(adj, 1, rnd));
  const otherAdj = shuffle(
    ADJECTIVES.filter((a) => a.core && !task.adjectives.includes(a.en)),
    rnd,
  )[0];
  if (otherAdj) wrong.push(otherAdj.en);
  // "not" when it should not be there
  if (!task.negative) wrong.push('not');
  // a small letter at the start, to practise capitals (not for "I")
  if (subject !== 'I' && subject.length > 1) wrong.push(subject.toLowerCase());
  const all = [...right, ...wrong.filter((w) => w && !right.includes(w))];
  return shuffle(all, rnd).map((text, i) => ({ id: `c${i}`, text }));
}

/** spelling (type the whole word): the right spelling among misspellings */
export function spellingBank(q: TypeQuestion): BankChip[] {
  const word = q.answers[0];
  const rnd = seeded(hash(q.id));
  const all = [word, ...misspellings(word, 3, rnd)];
  return shuffle(all, rnd).map((text, i) => ({ id: `c${i}`, text }));
}

/** missing-letter question: the right letter among other letters */
export function letterBank(q: TypeQuestion): BankChip[] {
  // for missing-letter questions the answer is the letter itself
  const right = q.answers[0].toLowerCase();
  const rnd = seeded(hash(q.id));
  const pool = (/[aeiou]/.test(right) ? 'aeiouy' : 'bcdfghklmnprstw').split('').filter((l) => l !== right);
  const letters = [right, ...shuffle(pool, rnd).slice(0, 3)];
  return shuffle(letters, rnd).map((text, i) => ({ id: `c${i}`, text }));
}

const STOP = new Set(['the', 'and', 'is', 'are', 'am', 'a', 'an', 'to', 'in', 'on', 'at', 'of', 'my', 'it', 'we', 'he', 'she', 'they', 'you', 'i', 'her', 'his', 'our', 'their', 'with', 'for', 'this', 'that', 'there', 'not', 'very', 'so', 'too']);

/** short-answer reading / listening question: answer words + other words from the same text */
export function answerBank(q: TypeQuestion): BankChip[] {
  const rnd = seeded(hash(q.id));
  const [kind, pid] = q.itemId.split(':');
  const passage = kind === 'read' ? READING_BY_ID[pid] : kind === 'listen' ? LISTENING_BY_ID[pid] : undefined;
  // the shortest accepted answer, split into words
  const best = [...q.answers].sort((a, b) => a.length - b.length)[0].replace(/[.!?]$/, '');
  const right = best.split(/\s+/).filter(Boolean);
  const rightLower = new Set(right.map((w) => w.toLowerCase()));
  const accepted = new Set(q.answers.flatMap((a) => a.toLowerCase().replace(/[.!?]/g, '').split(/\s+/)));
  const candidates = new Set<string>();
  for (const line of passage?.lines ?? []) {
    for (const raw of line.text.split(/\s+/)) {
      const w = raw.replace(/[^A-Za-z0-9']/g, '');
      const lw = w.toLowerCase();
      if (w.length < 3 || STOP.has(lw) || accepted.has(lw) || rightLower.has(lw) || /'s$/.test(lw)) continue;
      candidates.add(w);
    }
  }
  const wrong = shuffle([...candidates], rnd).slice(0, Math.max(3, 6 - right.length));
  return shuffle([...right, ...wrong], rnd).map((text, i) => ({ id: `c${i}`, text }));
}

/** add a chip to the text being written (handles spaces and the full stop) */
export function appendWord(value: string, word: string): string {
  const v = value.replace(/\s+$/, '');
  if (!v) return word;
  if (/^[.!?,]$/.test(word)) return v + word;
  return `${v} ${word}`;
}

/** remove the last word (or full stop) */
export function removeLastWord(value: string): string {
  const v = value.replace(/\s+$/, '');
  if (/[.!?,]$/.test(v)) return v.slice(0, -1);
  return v.replace(/\s*\S+$/, '');
}

export { cap };
