import { useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import type { Question } from '../../types';
import { useApp } from '../../hooks/useApp';
import { PracticeRunner } from './PracticeRunner';
import { allQuestions, matchQuestion, questionById, questionsBySkill, vocabPool, vocabQuestionsFor, wordsOnPage, type VocabMode } from '../../services/questionBank';
import { buildRound, itemScore, pickQuestion, troubleItems } from '../../services/learningEngine';
import { VOCABULARY } from '../../data/vocabulary';
import { buildConfusableQuestions } from '../../data/confusables';
import { EmptyState, Page, TopBar } from '../../components/ui';
import { Mascot } from '../../components/illustrations/Mascot';
import { seeded, shuffle } from '../../utils/text';
import { buildExam, gradeAnswer } from '../../services/examEngine';

/** number of questions in a round by the chosen training time (5–10) */
export function roundSize(minutes: number): number {
  if (minutes <= 5) return 5;
  if (minutes <= 10) return 7;
  if (minutes <= 15) return 8;
  return 10;
}

const REQUIRED_SKILLS = new Set(['vocab', 'pronouns', 'tobe', 'writing']);

interface Built {
  title: string;
  questions: Question[];
  pool: Question[];
}

function build(kind: string, params: URLSearchParams, progress: ReturnType<typeof useApp>['progress'], size: number, seed: number): Built {
  const now = Date.now();
  const rnd = seeded(seed);
  const pages = params.get('pages')?.split(',').map(Number).filter(Boolean);
  switch (kind) {
    case 'daily': {
      const pool = allQuestions().filter((q) => REQUIRED_SKILLS.has(q.skill));
      return { title: 'אימון מותאם אישית', questions: buildRound(progress, pool, { size, now, rnd }), pool };
    }
    case 'diagnostic': {
      const bank = allQuestions();
      const pickFrom = (f: (q: Question) => boolean, n: number) => shuffle(bank.filter(f), rnd).slice(0, n);
      const qs = [
        ...pickFrom((q) => q.skill === 'vocab' && (q.mode === 'en-he' || q.mode === 'he-en'), 2),
        ...pickFrom((q) => q.skill === 'pronouns' && q.mode.startsWith('replace'), 2),
        ...pickFrom((q) => q.skill === 'tobe' && q.mode === 'fill', 2),
        ...pickFrom((q) => q.skill === 'tobe' && q.mode === 'make-negative', 1),
        ...pickFrom((q) => q.skill === 'writing' && q.mode === 'write-translate', 1),
      ];
      return { title: 'אבחון קצר', questions: qs, pool: bank };
    }
    case 'vocab': {
      const mode = params.get('mode') as VocabMode | 'match' | null;
      const words = pages?.length ? VOCABULARY.filter((w) => pages.includes(w.page)) : VOCABULARY;
      if (mode === 'match') {
        const rounds = Math.max(1, Math.min(3, Math.ceil(words.length / 6)));
        const sh = shuffle(words, rnd);
        const perRound = window.innerHeight < 700 ? 4 : 5;
        const qs: Question[] = [];
        for (let i = 0; i < rounds; i++) {
          const chunk = sh.slice(i * perRound, i * perRound + perRound);
          if (chunk.length >= 3) qs.push(matchQuestion(chunk, `match-${i}`));
        }
        return { title: 'התאמת זוגות', questions: qs, pool: qs };
      }
      if (mode === 'spell-missing' || mode === 'spell-scramble' || mode === 'spell-free') {
        const pool = vocabQuestionsFor(words, [mode], rnd);
        return { title: 'איות (תרגול רשות)', questions: shuffle(pool, rnd).slice(0, size), pool };
      }
      const pool = mode ? vocabQuestionsFor(words, [mode]) : vocabPool(pages);
      const title = pages?.length ? `אוצר מילים · ${pages.length > 1 ? 'עמודים' : 'עמוד'} ${pages.join(', ')}` : 'אוצר מילים';
      return { title, questions: buildRound(progress, pool, { size, now, rnd }), pool };
    }
    case 'weak-vocab':
    case 'morning-words': {
      const pool = vocabPool();
      const ranked = VOCABULARY.map((w) => ({ w, it: progress.items[`vocab:${w.id}`] }))
        .filter((x) => kind === 'morning-words' || (x.it && x.it.errors > 0))
        .sort((a, b) => itemScore(a.it) - itemScore(b.it) || (b.it?.errors ?? 0) - (a.it?.errors ?? 0));
      const n = kind === 'morning-words' ? 5 : size;
      const words = ranked.slice(0, n).map((x) => x.w);
      const qs = words.map((w) => pickQuestion(progress, pool.filter((q) => q.itemId === `vocab:${w.id}`), new Set(), rnd));
      return { title: kind === 'morning-words' ? 'המילים הקשות – חזרה קצרה' : 'חזרה על מילים חלשות', questions: shuffle(qs, rnd), pool };
    }
    case 'pronouns': {
      const pool = questionsBySkill('pronouns');
      return { title: 'כינויי גוף', questions: buildRound(progress, pool, { size, now, rnd }), pool };
    }
    case 'tobe': {
      const focus = params.get('focus');
      const modes = params.get('modes')?.split(',');
      const all = questionsBySkill('tobe').filter((q) => !modes || modes.includes(q.mode));
      const pool =
        focus === 'aff' ? all.filter((q) => q.itemId.startsWith('tobe:aff')) : focus === 'neg' ? all.filter((q) => q.itemId.startsWith('tobe:neg') || q.itemId === 'tobe:contr') : all;
      const title = focus === 'aff' ? 'To Be – משפטי חיוב' : focus === 'neg' ? 'To Be – משפטי שלילה' : 'To Be – תרגול משולב';
      // To Be has few items with many questions: ask several questions per item
      const qs = shuffle(pool, rnd)
        .sort((a, b) => itemScore(progress.items[a.itemId]) - itemScore(progress.items[b.itemId]))
        .slice(0, size * 3);
      return { title, questions: shuffle(qs, rnd).slice(0, size), pool };
    }
    case 'writing':
    case 'morning-write': {
      const level = Number(params.get('level')) || 0;
      const all = questionsBySkill('writing');
      const pool = level ? all.filter((q) => q.kind === 'write' && q.task.level === level) : all;
      if (!pool.length) return { title: 'כתיבה', questions: [], pool: all };
      const n = kind === 'morning-write' ? 2 : Math.min(size, 6);
      const ordered = shuffle(pool, rnd).sort((a, b) => itemScore(progress.items[a.itemId]) - itemScore(progress.items[b.itemId]));
      return { title: kind === 'morning-write' ? 'שני משפטי תיאור' : 'כתיבת משפטי תיאור', questions: shuffle(ordered.slice(0, n), rnd), pool };
    }
    case 'confusables': {
      const set = params.get('set');
      const all = buildConfusableQuestions();
      const pool = set ? all.filter((q) => q.id.startsWith(`cf-${set}-`)) : all;
      return { title: 'מילים שמתבלבלים ביניהן', questions: shuffle(pool, rnd).slice(0, set ? 10 : size), pool };
    }
    case 'mistakes': {
      const trouble = troubleItems(progress).filter((it) => !it.id.startsWith('listen:') && !it.id.startsWith('read:') && !it.id.startsWith('spell:'));
      const prefix = params.get('topic');
      const filtered = prefix ? trouble.filter((it) => it.id.startsWith(prefix)) : trouble;
      const bank = allQuestions();
      const qs: Question[] = [];
      for (const it of filtered.slice(0, prefix ? 10 : 7)) {
        const forItem = bank.filter((q) => q.itemId === it.id);
        if (!forItem.length) continue;
        const avoid = new Set<string>(it.lastQuestionId ? [it.lastQuestionId] : []);
        qs.push(pickQuestion(progress, forItem, avoid, rnd));
      }
      return { title: '5 דקות לחיזוק', questions: qs, pool: bank };
    }
    case 'exam-mistakes': {
      const id = params.get('id') ?? 'A';
      const attempt = progress.exams[id];
      if (!attempt?.submitted) return { title: 'אימון מהטעויות במבחן', questions: [], pool: [] };
      const exam = buildExam(id, attempt.questionIds);
      const bank = allQuestions();
      const items = [...new Set(exam.questions.filter((q) => gradeAnswer(q.q, attempt.answers[q.key]) < 1).map((q) => q.q.itemId))].filter((it) => !it.startsWith('listen:') && !it.startsWith('read:'));
      const qs: Question[] = [];
      for (const itemId of items.slice(0, 10)) {
        const forItem = bank.filter((q) => q.itemId === itemId);
        if (forItem.length) qs.push(pickQuestion(progress, forItem, new Set(exam.questions.map((q) => q.q.id)), rnd));
      }
      return { title: 'אימון מהטעויות במבחן', questions: qs, pool: bank };
    }
    case 'item': {
      const id = params.get('id') ?? '';
      const bank = allQuestions().filter((q) => q.itemId === id);
      return { title: 'תרגול חוזר', questions: shuffle(bank, rnd).slice(0, 4), pool: bank };
    }
    case 'question': {
      const q = questionById(params.get('id') ?? '');
      return { title: 'תרגול', questions: q ? [q] : [], pool: allQuestions() };
    }
    case 'page': {
      const page = Number(params.get('page'));
      const words = wordsOnPage(page);
      const pool = vocabQuestionsFor(words);
      return { title: `עמוד ${page}`, questions: buildRound(progress, pool, { size, now, rnd }), pool };
    }
    default:
      return { title: '', questions: [], pool: [] };
  }
}

export function RunScreen() {
  const { kind = 'daily' } = useParams();
  const [params] = useSearchParams();
  const { progress, profile, t } = useApp();
  const nav = useNavigate();
  const [seed, setSeed] = useState(() => Date.now() % 1_000_000);
  // build once per seed (progress changes during the round must not rebuild it)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const built = useMemo(() => build(kind, params, progress, roundSize(profile?.settings.sessionMinutes ?? 15), seed), [kind, params, seed]);
  const exit = () => (window.history.length > 1 ? nav(-1) : nav('/'));

  if (!built.questions.length) {
    return (
      <>
        <TopBar title={built.title || 'תרגול'} />
        <Page>
          <EmptyState
            art={<Mascot theme={profile?.theme} mood="cheer" className="h-24 w-24" />}
            title={kind === 'mistakes' || kind === 'weak-vocab' ? t('אין כרגע מה לחזק – {מעולה|מעולה|מעולה}!') : 'אין שאלות זמינות כרגע'}
            text={kind === 'mistakes' || kind === 'weak-vocab' ? 'כשתהיה טעות, היא תופיע כאן לתרגול חוזר.' : 'נסו מסלול אחר.'}
            action={
              <button type="button" className="btn btn-primary" onClick={() => nav('/run/daily', { replace: true })}>
                לאימון מותאם אישית
              </button>
            }
          />
        </Page>
      </>
    );
  }

  return (
    <PracticeRunner
      key={`${kind}?${params.toString()}#${seed}`}
      title={built.title}
      questions={built.questions}
      pool={built.pool}
      kind={kind}
      taskId={params.get('task')}
      onExit={exit}
      onRestart={() => setSeed((s) => s + 1)}
    />
  );
}

