import type { ChoiceOption, ChoiceQuestion, MatchQuestion, OrderQuestion, Passage, PassageQuestion, Question, TypeQuestion, VocabWord, WriteQuestion } from '../types';
import { PICTURE_CONFLICTS, VOCABULARY, WORD_BY_ID, wordsOnPage } from '../data/vocabulary';
import { buildPronounQuestions } from '../data/pronouns';
import { buildGrammarQuestions } from '../data/grammar';
import { buildConfusableQuestions } from '../data/confusables';
import { WRITING_TASKS, writingItemId } from '../data/writing';
import { seeded, shuffle } from '../utils/text';

/* ------------------------------ vocabulary ------------------------------ */

export const VOCAB_MODES = ['en-he', 'he-en', 'listen', 'cloze', 'picture'] as const;
export type VocabMode = (typeof VOCAB_MODES)[number] | 'spell-missing' | 'spell-scramble' | 'spell-free';

export function vocabItemId(w: VocabWord | string) {
  return `vocab:${typeof w === 'string' ? w : w.id}`;
}

function heWhy(chosen: VocabWord, target: VocabWord) {
  return `${chosen.en} = ${chosen.he}. המילה ${target.en} פירושה ${target.he}.`;
}

function distractorWords(w: VocabWord): VocabWord[] {
  const ds = w.distractors.map((id) => WORD_BY_ID[id]).filter(Boolean);
  // safety: never use a distractor with the same / overlapping Hebrew meaning
  const meanings = new Set([w.he, ...w.heAlt]);
  return ds.filter((d) => !meanings.has(d.he) && !d.heAlt.some((a) => meanings.has(a))).slice(0, 3);
}

export function vocabQuestion(w: VocabWord, mode: VocabMode, rnd: () => number = Math.random): Question | null {
  const ds = distractorWords(w);
  const base = { skill: 'vocab' as const, itemId: vocabItemId(w), mode };
  switch (mode) {
    case 'en-he':
    case 'listen': {
      const options: ChoiceOption[] = [
        { id: w.id, label: w.he, lang: 'he' },
        ...ds.map((d) => ({ id: d.id, label: d.he, lang: 'he' as const, why: heWhy(d, w) })),
      ];
      const q: ChoiceQuestion = {
        ...base,
        id: `v-${mode}-${w.id}`,
        kind: 'choice',
        prompt: mode === 'listen' ? '{הקשב|הקשיבי|הקשיבו} למילה ו{בחר|בחרי|בחרו} את הפירוש.' : `מה הפירוש של המילה?`,
        stem: mode === 'listen' ? undefined : w.en,
        audio: w.en,
        audioOnly: mode === 'listen',
        options,
        correct: [w.id],
        explain: `${w.en} = ${w.he}${w.tip ? `. ${w.tip}` : ''}`,
        model: w.examples[0].en,
      };
      return q;
    }
    case 'he-en': {
      const q: ChoiceQuestion = {
        ...base,
        id: `v-he-en-${w.id}`,
        kind: 'choice',
        prompt: `איך אומרים "${w.he.split(',')[0]}" באנגלית?`,
        options: [
          { id: w.id, label: w.en, lang: 'en' },
          ...ds.map((d) => ({ id: d.id, label: d.en, lang: 'en' as const, why: heWhy(d, w) })),
        ],
        correct: [w.id],
        explain: `${w.he} = ${w.en}`,
        model: w.examples[0].en,
      };
      return q;
    }
    case 'cloze': {
      const c = w.clozes[0];
      const q: ChoiceQuestion = {
        ...base,
        id: `v-cloze-${w.id}`,
        kind: 'choice',
        prompt: '{השלם|השלימי|השלימו} את המשפט.',
        stem: c.sentence,
        options: c.options.map((o, i) => {
          const ow = VOCABULARY.find((x) => x.en.toLowerCase() === o.toLowerCase());
          return {
            id: `o${i}`,
            label: o,
            lang: 'en' as const,
            why: i === 0 ? undefined : `${ow ? `${o} = ${ow.he}. ` : ''}המשפט אומר: "${c.he}" – לכן ${c.options[0]}.`,
          };
        }),
        correct: ['o0'],
        explain: `${c.sentence.replace('___', c.options[0])} – ${c.he}`,
        model: c.sentence.replace('___', c.options[0]),
      };
      return q;
    }
    case 'picture': {
      if (!w.picture) return null;
      const conflicts = new Set(PICTURE_CONFLICTS.filter((g) => g.includes(w.id)).flat());
      const pool = VOCABULARY.filter((x) => x.picture && x.id !== w.id && !conflicts.has(x.id));
      const others: VocabWord[] = [];
      for (const cand of shuffle(pool, rnd)) {
        if (others.length >= 3) break;
        // make sure the chosen options don't conflict with each other either
        const clash = PICTURE_CONFLICTS.some((g) => g.includes(cand.id) && others.some((o) => g.includes(o.id)));
        if (!clash) others.push(cand);
      }
      const q: ChoiceQuestion = {
        ...base,
        id: `v-pic-${w.id}`,
        kind: 'choice',
        prompt: 'איזו מילה מתאימה לתמונה?',
        picture: w.picture,
        options: [
          { id: w.id, label: w.en, lang: 'en' },
          ...others.map((o) => ({ id: o.id, label: o.en, lang: 'en' as const, why: `${o.en} = ${o.he}. בתמונה: ${w.he} = ${w.en}.` })),
        ],
        correct: [w.id],
        explain: `${w.en} = ${w.he}`,
        layout: 'grid',
      };
      return q;
    }
    case 'spell-missing': {
      const letters = w.en.split('');
      const idxs = letters.map((ch, i) => (/[a-z]/i.test(ch) ? i : -1)).filter((i) => i >= 0);
      const hide = idxs[Math.floor(rnd() * idxs.length)];
      const pattern = letters.map((ch, i) => (i === hide ? '_' : ch)).join('');
      const q: TypeQuestion = {
        ...base,
        skill: 'spelling',
        itemId: `spell:${w.id}`,
        id: `v-spm-${w.id}`,
        kind: 'type',
        spell: 'missing',
        pattern,
        prompt: `איזו אות חסרה? (${w.he.split(',')[0]})`,
        audio: w.en,
        answers: [letters[hide].toLowerCase()],
        explain: `${w.en} = ${w.he}`,
      };
      return q;
    }
    case 'spell-scramble': {
      const letters = w.en.replace(/ /g, '').split('');
      let mixed = shuffle(letters, rnd);
      if (mixed.join('') === letters.join('')) mixed = letters.slice().reverse();
      const q: TypeQuestion = {
        ...base,
        skill: 'spelling',
        itemId: `spell:${w.id}`,
        id: `v-sps-${w.id}`,
        kind: 'type',
        spell: 'scramble',
        letters: mixed,
        prompt: `{סדר|סדרי|סדרו} את האותיות: ${w.he.split(',')[0]}`,
        audio: w.en,
        answers: [w.en.replace(/ /g, '').toLowerCase()],
        explain: `${w.en} = ${w.he}`,
      };
      return q;
    }
    case 'spell-free': {
      const q: TypeQuestion = {
        ...base,
        skill: 'spelling',
        itemId: `spell:${w.id}`,
        id: `v-spf-${w.id}`,
        kind: 'type',
        spell: 'free',
        prompt: `{כתוב|כתבי|כתבו} באנגלית: ${w.he.split(',')[0]}`,
        audio: w.en,
        answers: [w.en.toLowerCase()],
        explain: `${w.he} = ${w.en}`,
      };
      return q;
    }
  }
}

export function vocabQuestionsFor(words: VocabWord[], modes: readonly VocabMode[] = VOCAB_MODES, rnd: () => number = seeded(7)): Question[] {
  const out: Question[] = [];
  for (const w of words) for (const m of modes) {
    const q = vocabQuestion(w, m, rnd);
    if (q) out.push(q);
  }
  return out;
}

/** matching game: 4–6 pairs */
export function matchQuestion(words: VocabWord[], id = 'match'): MatchQuestion {
  return {
    id,
    kind: 'match',
    skill: 'vocab',
    itemId: vocabItemId(words[0]),
    mode: 'match',
    prompt: '{התאם|התאימי|התאימו} כל מילה באנגלית לפירוש שלה. {לחץ|לחצי|לחצו} על מילה ואז על הפירוש.',
    pairs: words.map((w) => ({ id: w.id, left: w.en, right: w.he, leftLang: 'en', rightLang: 'he', itemId: vocabItemId(w) })),
  };
}

/* ------------------------------ passages → questions ------------------------------ */

export function passageItemId(p: Passage) {
  return `${p.kind === 'listening' ? 'listen' : 'read'}:${p.id}`;
}

export function passageQuestion(p: Passage, pq: PassageQuestion, exam = false): Question {
  const base = {
    id: `${p.id}-${pq.id}`,
    skill: p.kind === 'listening' ? ('listening' as const) : ('reading' as const),
    itemId: passageItemId(p),
    mode: pq.type,
    prompt: exam ? '' : (pq.qHe ?? ''),
    stem: pq.q,
    explain: pq.explainHe,
  };
  if (pq.type === 'open') {
    const q: TypeQuestion = { ...base, kind: 'type', answers: pq.accept ?? [] };
    return q;
  }
  if (pq.type === 'order') {
    const q: OrderQuestion = { ...base, kind: 'order', tokens: pq.events ?? [], answers: [pq.events ?? []] };
    return q;
  }
  const answers = Array.isArray(pq.answer) ? pq.answer : [pq.answer ?? 0];
  const q: ChoiceQuestion = {
    ...base,
    kind: 'choice',
    options: (pq.options ?? []).map((o, i) => ({
      id: `o${i}`,
      label: o,
      lang: /[\u0590-\u05FF]/.test(o) ? 'he' : 'en',
      picture: pq.pictures?.[i],
      why: answers.includes(i) ? undefined : pq.explainHe,
    })),
    correct: answers.map((i) => `o${i}`),
    layout: pq.type === 'picture' ? 'pictures' : pq.type === 'tf' ? 'grid' : 'list',
  };
  return q;
}

/* ------------------------------ writing ------------------------------ */

export function writingQuestions(): WriteQuestion[] {
  return WRITING_TASKS.map((t) => ({
    id: `wr-${t.id}`,
    kind: 'write',
    skill: 'writing',
    itemId: writingItemId(t),
    mode: t.picture ? 'write-picture' : t.promptHe.includes('מהמילים') ? 'write-words' : 'write-translate',
    prompt: t.promptHe.startsWith('{') ? t.promptHe : `{כתוב|כתבי|כתבו} באנגלית: "${t.promptHe}"`,
    picture: t.picture,
    task: t,
    model: t.model,
  }));
}

/* ------------------------------ whole bank ------------------------------ */

let _bank: Question[] | null = null;
export function allQuestions(): Question[] {
  if (_bank) return _bank;
  _bank = [
    ...vocabQuestionsFor(VOCABULARY),
    ...buildPronounQuestions(),
    ...buildGrammarQuestions(),
    ...buildConfusableQuestions(),
    ...writingQuestions(),
  ];
  return _bank;
}

export function questionsBySkill(skill: Question['skill']): Question[] {
  return allQuestions().filter((q) => q.skill === skill);
}

export function questionById(id: string): Question | undefined {
  return allQuestions().find((q) => q.id === id);
}

export function vocabPool(pages?: number[]): Question[] {
  const words = pages?.length ? VOCABULARY.filter((w) => pages.includes(w.page)) : VOCABULARY;
  return vocabQuestionsFor(words);
}

export { wordsOnPage };
