import { WRITING_TASKS } from '../data/writing';
import { VOCABULARY } from '../data/vocabulary';
import { LISTENING, } from '../data/listening';
import { READING } from '../data/reading';
import { answerBank, appendWord, letterBank, misspellings, removeLastWord, sentenceBank, sentenceTokens, spellingBank } from '../services/wordBank';
import { checkSentence, knownWords } from '../services/writingChecker';
import { isTypeAnswerCorrect } from '../services/examEngine';
import { passageQuestion, vocabQuestion } from '../services/questionBank';
import type { TypeQuestion } from '../types';

describe('word bank', () => {
  it('every writing bank can build the model sentence, and it passes the checker', () => {
    for (const t of WRITING_TASKS) {
      const chips = sentenceBank(t).map((c) => c.text);
      const tokens = sentenceTokens(t.model);
      for (const tok of tokens) expect(chips, `${t.id} has "${tok}"`).toContain(tok);
      const built = tokens.reduce((v, w) => appendWord(v, w), '');
      expect(built, t.id).toBe(t.model);
      expect(checkSentence(built, t).perfect, t.id).toBe(true);
    }
  });

  it('every writing bank also has at least 3 wrong words, and no duplicates', () => {
    for (const t of WRITING_TASKS) {
      const chips = sentenceBank(t).map((c) => c.text);
      const wrong = chips.filter((c) => !sentenceTokens(t.model).includes(c));
      expect(wrong.length, t.id).toBeGreaterThanOrEqual(3);
      expect(new Set(chips).size, t.id).toBe(chips.length);
      // a wrong verb is always offered, so the bank never gives the answer away
      expect(chips.filter((c) => ['am', 'is', 'are'].includes(c)).length, t.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('misspellings are different and are not real words', () => {
    const real = knownWords();
    for (const w of VOCABULARY) {
      for (const m of misspellings(w.en, 3)) {
        expect(m.toLowerCase()).not.toBe(w.en.toLowerCase());
        expect(real.has(m.toLowerCase()), `${w.en} → ${m}`).toBe(false);
      }
    }
    expect(misspellings('happy', 3)).toContain('hapy');
  });

  it('spelling banks have exactly one correct spelling', () => {
    for (const w of VOCABULARY) {
      const q = vocabQuestion(w, 'spell-free') as TypeQuestion | null;
      if (!q) continue;
      const chips = spellingBank(q).map((c) => c.text);
      expect(chips.filter((c) => isTypeAnswerCorrect(q, c)), w.id).toHaveLength(1);
      expect(chips.length, w.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('missing-letter banks hold the right letter once', () => {
    for (const w of VOCABULARY) {
      const q = vocabQuestion(w, 'spell-missing') as TypeQuestion | null;
      if (!q) continue;
      const chips = letterBank(q).map((c) => c.text);
      const right = q.answers[0].toLowerCase();
      expect(chips.filter((c) => c === right), w.id).toHaveLength(1);
      expect(chips).toHaveLength(4);
    }
  });

  it('short-answer banks can build an accepted answer and add wrong words from the text', () => {
    for (const p of [...LISTENING, ...READING]) {
      for (const pq of p.questions) {
        if (pq.type !== 'open') continue;
        const q = passageQuestion(p, pq) as TypeQuestion;
        const chips = answerBank(q).map((c) => c.text);
        const best = [...q.answers].sort((a, b) => a.length - b.length)[0].replace(/[.!?]$/, '');
        const words = best.split(/\s+/);
        for (const w of words) expect(chips, `${q.id} has "${w}"`).toContain(w);
        expect(isTypeAnswerCorrect(q, words.reduce((v, w) => appendWord(v, w), '')), q.id).toBe(true);
        expect(chips.length - words.length, q.id).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('appends and removes words with correct spacing', () => {
    let v = '';
    for (const w of ['She', 'is', 'happy', '.']) v = appendWord(v, w);
    expect(v).toBe('She is happy.');
    expect(removeLastWord(v)).toBe('She is happy');
    expect(removeLastWord('She is happy')).toBe('She is');
  });
});
