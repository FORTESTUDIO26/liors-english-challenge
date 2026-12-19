import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, BookOpenCheck, ChevronLeft, Ear, Image as ImageIcon, Keyboard, Languages, Layers, Puzzle, Shuffle, SpellCheck, TextCursorInput, X } from 'lucide-react';
import type { VocabPage, VocabWord } from '../../types';
import { CHAPTERS, VOCABULARY, wordsOnPage } from '../../data/vocabulary';
import { CONFUSABLES } from '../../data/confusables';
import { useApp } from '../../hooks/useApp';
import { En, Page, ProgressBar, SectionTitle, Sheet, SpeakButton, StatusBadge, TopBar } from '../../components/ui';
import { LessonEntry } from '../lessons/LessonPlayer';
import { Illustration } from '../../components/illustrations/Illustration';
import { countByStatus, status } from '../../services/learningEngine';
import { markTaskDone } from '../../services/dailyPlan';
import { MixedText } from '../runner/Feedback';

export const PAGE_STYLE: Record<VocabPage, { text: string; bg: string; ring: string; name: string }> = {
  20: { text: 'text-p20', bg: 'bg-p20-soft', ring: 'border-p20', name: 'כתום' },
  26: { text: 'text-p26', bg: 'bg-p26-soft', ring: 'border-p26', name: 'כחול' },
  34: { text: 'text-p34', bg: 'bg-p34-soft', ring: 'border-p34', name: 'סגול' },
  42: { text: 'text-p42', bg: 'bg-p42-soft', ring: 'border-p42', name: 'ירוק' },
};

export function VocabHome() {
  const { progress } = useApp();
  const total = countByStatus(progress, VOCABULARY.map((w) => `vocab:${w.id}`));
  return (
    <>
      <TopBar title="אוצר המילים שלי" />
      <Page>
        <div className="card mt-2 flex items-center gap-4 p-4">
          <Illustration name="track-vocab" className="h-16 w-16" />
          <div className="flex-1">
            <p className="font-bold">47 מילים מ-4 עמודים בספר</p>
            <p className="text-sm text-muted">
              {total.mastered} בשליטה · {total.learning} בתהליך · {total.weak} לחיזוק · {total.new} עוד לא תורגלו
            </p>
            <ProgressBar value={(total.mastered + total.learning * 0.5) / 47} className="mt-2" label="התקדמות באוצר המילים" />
          </div>
        </div>
        <LessonEntry topic="/vocab" />

        <SectionTitle>{'בחרו עמוד מהספר'}</SectionTitle>
        <ul className="grid grid-cols-2 gap-3">
          {CHAPTERS.map((c) => {
            const ids = wordsOnPage(c.page).map((w) => `vocab:${w.id}`);
            const s = countByStatus(progress, ids);
            const st = PAGE_STYLE[c.page];
            return (
              <li key={c.page}>
                <Link to={`/vocab/${c.page}`} className={`card flex h-full flex-col gap-2 border-t-[6px] p-3 ${st.ring}`}>
                  <div className={`flex items-center justify-between rounded-xl ${st.bg} px-2 py-1`}>
                    <span className={`text-sm font-bold ${st.text}`}>עמוד {c.page}</span>
                    <Illustration name={c.icon} className="h-12 w-12" />
                  </div>
                  <En className="text-lg font-bold leading-tight">{c.title}</En>
                  <span className="text-xs text-muted">{c.titleHe} · {ids.length} מילים</span>
                  <ProgressBar value={(s.mastered + s.learning * 0.5) / ids.length} label={`התקדמות בעמוד ${c.page}`} />
                  <span className="text-xs text-muted">
                    {s.mastered}/{ids.length} בשליטה
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <SectionTitle>תרגול משולב</SectionTitle>
        <div className="grid gap-3">
          <ModeLink to="/run/vocab" icon={<Shuffle />} title="כל 47 המילים" desc="סבב מותאם אישית מכל העמודים" />
          <ModeLink to="/vocab/confusables" icon={<Layers />} title="מילים שמתבלבלים ביניהן" desc="teach/study · her/their · flour/flower ועוד" />
          <ModeLink to="/run/vocab?mode=match" icon={<Puzzle />} title="התאמת זוגות" desc="מילים מכל העמודים" />
        </div>
      </Page>
    </>
  );
}

function ModeLink({ to, icon, title, desc, optional }: { to: string; icon: React.ReactNode; title: string; desc: string; optional?: boolean }) {
  return (
    <Link to={to} className="card flex min-h-16 items-center gap-3 p-3">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-soft text-primary [&>svg]:h-5 [&>svg]:w-5" aria-hidden>
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold">
          {title} {optional && <span className="chip ms-1 bg-[#EEEDF4] text-muted">רשות</span>}
        </span>
        <span className="block text-sm text-muted">
          <MixedText text={desc} />
        </span>
      </span>
      <ChevronLeft className="h-5 w-5 text-muted" aria-hidden />
    </Link>
  );
}

export function VocabPageScreen() {
  const { page: pageParam } = useParams();
  const page = Number(pageParam) as VocabPage;
  const chapter = CHAPTERS.find((c) => c.page === page);
  const { progress, t } = useApp();
  const [word, setWord] = useState<VocabWord | null>(null);
  if (!chapter) return <NotFoundInline />;
  const words = wordsOnPage(page);
  const st = PAGE_STYLE[page];
  const hasPictures = words.filter((w) => w.picture).length >= 3;
  return (
    <>
      <TopBar title={`עמוד ${page} · ${chapter.titleHe}`} />
      <Page>
        <div className={`mt-2 flex items-center gap-4 rounded-[1.25rem] ${st.bg} p-4`}>
          <Illustration name={chapter.icon} className="h-20 w-20" />
          <div>
            <En className={`block text-2xl font-bold ${st.text}`}>{chapter.title}</En>
            <p className="text-sm text-muted">{words.length} מילים · {t('{התחל|התחילי|התחילו} בלימוד ואז {תרגל|תרגלי|תרגלו}')}</p>
          </div>
        </div>

        <SectionTitle>מצבי למידה ותרגול</SectionTitle>
        <div className="grid gap-3">
          <ModeLink to={`/vocab/${page}/cards`} icon={<BookOpenCheck />} title="1. לומדים מילים" desc="כרטיסיות עם שמע, תמונה ומשפט לדוגמה" />
          <ModeLink to={`/run/vocab?pages=${page}&mode=en-he`} icon={<Languages />} title="2. אנגלית → עברית" desc="מה פירוש המילה?" />
          <ModeLink to={`/run/vocab?pages=${page}&mode=he-en`} icon={<Languages />} title="3. עברית → אנגלית" desc="איך אומרים באנגלית?" />
          <ModeLink to={`/run/vocab?pages=${page}&mode=match`} icon={<Puzzle />} title="4. התאמת זוגות" desc="לחיצה על מילה ואז על הפירוש" />
          <ModeLink to={`/run/vocab?pages=${page}&mode=listen`} icon={<Ear />} title="5. זיהוי לפי שמיעה" desc="שומעים ובוחרים את הפירוש" />
          <ModeLink to={`/run/vocab?pages=${page}&mode=cloze`} icon={<TextCursorInput />} title="6. השלמת משפטים" desc="איזו מילה חסרה?" />
          {hasPictures && <ModeLink to={`/run/vocab?pages=${page}&mode=picture`} icon={<ImageIcon />} title="7. מילה ותמונה" desc="רק מילים שאפשר לצייר בבירור" />}
          <ModeLink to={`/vocab/${page}/spelling`} icon={<SpellCheck />} title="8. איות בהדרגה" desc="אות חסרה · סידור אותיות · כתיבה" optional />
          <ModeLink to={`/run/vocab?pages=${page}`} icon={<Shuffle />} title="סבב מעורב מותאם" desc="שילוב של כל סוגי השאלות" />
        </div>

        <SectionTitle>המילים בעמוד</SectionTitle>
        <ul className="card divide-y divide-[#efedf6]">
          {words.map((w) => (
            <li key={w.id}>
              <button type="button" className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-start" onClick={() => setWord(w)}>
                <En className="w-28 shrink-0 text-lg font-bold">{w.en}</En>
                <span className="min-w-0 flex-1 truncate text-muted">{w.he}</span>
                <StatusBadge status={status(progress.items[`vocab:${w.id}`])} />
              </button>
            </li>
          ))}
        </ul>
      </Page>
      <WordSheet word={word} onClose={() => setWord(null)} />
    </>
  );
}

export function WordSheet({ word, onClose }: { word: VocabWord | null; onClose: () => void }) {
  return (
    <Sheet open={!!word} onClose={onClose} title={word ? <En>{word.en}</En> : ''}>
      {word && <WordDetail word={word} />}
    </Sheet>
  );
}

function WordDetail({ word }: { word: VocabWord }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        {word.picture && <Illustration name={word.picture} className="h-20 w-20" />}
        <div className="flex-1">
          <p className="text-xl font-bold">{word.he}</p>
          <p className="text-sm text-muted">
            {word.pos} · עמוד {word.page}
          </p>
        </div>
        <SpeakButton text={word.en} label={`השמעת ${word.en}`} />
      </div>
      {word.examples.map((ex) => (
        <div key={ex.en} className="rounded-2xl bg-soft/60 p-3">
          <div className="flex items-center gap-2">
            <En className="flex-1 text-lg">{ex.en}</En>
            <SpeakButton text={ex.en} size="sm" label="השמעת המשפט" />
          </div>
          <p className="text-muted">{ex.he}</p>
        </div>
      ))}
      {word.tip && (
        <p className="rounded-2xl bg-warn-soft p-3 text-warn">
          <MixedText text={`טיפ: ${word.tip}`} />
        </p>
      )}
    </div>
  );
}

/* ------------------------------ flash cards ------------------------------ */

export function Flashcards() {
  const { page: pageParam } = useParams();
  const [params] = useSearchParams();
  const page = Number(pageParam) as VocabPage;
  const words = useMemo(() => wordsOnPage(page), [page]);
  const [i, setI] = useState(0);
  const [reveal, setReveal] = useState(false);
  const [needMore, setNeedMore] = useState<string[]>([]);
  const { t, mutate } = useApp();
  const nav = useNavigate();
  const w = words[i];
  const st = PAGE_STYLE[page];
  const done = i >= words.length;

  const next = (more: boolean) => {
    if (more) {
      setNeedMore((n) => [...n, w.id]);
      // "need more practice" only makes the word due now – it is not an error and not a success
      mutate((p) => {
        const it = p.items[`vocab:${w.id}`];
        if (it) it.dueAt = Date.now();
      });
    }
    setReveal(false);
    setI((x) => x + 1);
    if (i + 1 >= words.length) mutate((p) => markTaskDone(p, params.get('task')));
  };

  if (!words.length) return <NotFoundInline />;

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4 safe-top">
      <div className="flex items-center gap-3 py-3">
        <button type="button" className="btn btn-ghost !min-h-12 !w-12 !p-0" onClick={() => nav(-1)} aria-label="יציאה">
          <X className="h-6 w-6" aria-hidden />
        </button>
        <ProgressBar value={i / words.length} tone="ribbon" label="התקדמות בכרטיסיות" />
        <span className="text-sm font-semibold text-muted">
          {Math.min(i + 1, words.length)}/{words.length}
        </span>
      </div>
      {done ? (
        <div className="mt-10 flex flex-col items-center gap-4 text-center">
          <h1 className="text-2xl font-extrabold">{t('{עברת|עברת|עברתם} על כל המילים בעמוד!')}</h1>
          <p className="text-muted">צפייה בכרטיסייה היא לימוד – עכשיו {t('{בדוק|בדקי|בדקו}')} את עצמך בתרגול.</p>
          {needMore.length > 0 && <p className="text-sm">מילים שסימנת לתרגול נוסף: <En>{needMore.map((id) => words.find((x) => x.id === id)?.en).join(', ')}</En></p>}
          <Link to={`/run/vocab?pages=${page}`} className="btn btn-primary w-full" replace>
            לתרגול המילים <ArrowLeft className="h-5 w-5" aria-hidden />
          </Link>
          <button type="button" className="btn btn-ghost" onClick={() => setI(0)}>
            לעבור שוב על הכרטיסיות
          </button>
        </div>
      ) : (
        <>
          <article key={w.id} className={`card anim-pop mt-2 flex flex-col items-center gap-3 border-t-[6px] p-5 text-center ${st.ring}`}>
            <span className={`chip ${st.bg} ${st.text}`}>עמוד {page}</span>
            {w.picture ? <Illustration name={w.picture} className="h-36 w-36" label={w.en} /> : <div className="h-4" />}
            <div className="flex items-center gap-3">
              <En className="en-xl">{w.en}</En>
              <SpeakButton text={w.en} label={`השמעת ${w.en}`} />
            </div>
            {reveal ? (
              <div className="anim-rise flex w-full flex-col gap-3">
                <p className="text-2xl font-bold">{w.he}</p>
                {w.examples.slice(0, 1).map((ex) => (
                  <div key={ex.en} className="rounded-2xl bg-soft/60 p-3">
                    <div className="flex items-center justify-center gap-2">
                      <En className="text-lg">{ex.en}</En>
                      <SpeakButton text={ex.en} size="sm" label="השמעת המשפט" />
                    </div>
                    <p className="text-muted">{ex.he}</p>
                  </div>
                ))}
                {w.tip && (
                  <p className="rounded-2xl bg-warn-soft p-3 text-sm text-warn">
                    <MixedText text={`טיפ לזכירה: ${w.tip}`} />
                  </p>
                )}
              </div>
            ) : (
              <button type="button" className="btn btn-soft w-full" onClick={() => setReveal(true)}>
                {t('{נסה|נסי|נסו} להיזכר – ואז {לחץ|לחצי|לחצו} להצגת התרגום')}
              </button>
            )}
          </article>
          <div className="safe-bottom mt-auto grid grid-cols-2 gap-3 py-4">
            <button type="button" className="btn btn-soft" onClick={() => next(true)}>
              {t('אני {צריך|צריכה|צריכים} עוד תרגול')}
            </button>
            <button type="button" className="btn btn-primary" onClick={() => next(false)}>
              {t('{ידעתי|ידעתי|ידענו}')}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function SpellingMenu() {
  const { page } = useParams();
  return (
    <>
      <TopBar title={`איות · עמוד ${page}`} />
      <Page>
        <p className="mt-2 rounded-2xl bg-soft p-3 text-sm">
          איות הוא תרגול רשות. הוא לא נכלל במדד המוכנות, כי המורה לא ציינה הכתבה.
        </p>
        <div className="mt-4 grid gap-3">
          <ModeLink to={`/run/vocab?pages=${page}&mode=spell-missing`} icon={<TextCursorInput />} title="שלב 1: אות חסרה" desc="השלמת אות אחת" />
          <ModeLink to={`/run/vocab?pages=${page}&mode=spell-scramble`} icon={<Shuffle />} title="שלב 2: סידור אותיות" desc="לחיצה על האותיות לפי הסדר" />
          <ModeLink to={`/run/vocab?pages=${page}&mode=spell-free`} icon={<Keyboard />} title="שלב 3: כתיבה עצמאית" desc="שומעים וכותבים את המילה" />
        </div>
      </Page>
    </>
  );
}

export function ConfusablesScreen() {
  return (
    <>
      <TopBar title="מילים שמתבלבלים ביניהן" />
      <Page>
        <p className="mt-2 text-muted">כל זוג מגיע עם הסבר קצר ותרגול ממוקד. מילים שאינן ברשימת החובה מסומנות כ"מילות עזר".</p>
        <Link to="/run/confusables" className="btn btn-primary mt-4 w-full">
          תרגול כל הזוגות
        </Link>
        <ul className="mt-4 grid gap-3">
          {CONFUSABLES.map((c) => (
            <li key={c.id} className="card p-4">
              <div className="flex items-center justify-between gap-2">
                <En className="text-xl font-bold">{c.title.split(' – ')[0]}</En>
                {c.helperWords && <span className="chip bg-[#EEEDF4] text-muted">מילת עזר: {c.helperWords.join(', ')}</span>}
              </div>
              <p className="mt-2 leading-relaxed">
                <MixedText text={c.explainHe} />
              </p>
              <ul className="mt-2 flex flex-col gap-2">
                {c.examples.map((ex) => (
                  <li key={ex.en} className="flex items-center gap-2 rounded-xl bg-soft/60 p-2">
                    <span className="flex-1">
                      <En className="block text-lg">{ex.en}</En>
                      <span className="text-sm text-muted">{ex.he}</span>
                    </span>
                    <SpeakButton text={ex.en} size="sm" />
                  </li>
                ))}
              </ul>
              <Link to={`/run/confusables?set=${c.id}`} className="btn btn-soft mt-3 w-full">
                תרגול הזוג הזה
              </Link>
            </li>
          ))}
        </ul>
      </Page>
    </>
  );
}

function NotFoundInline() {
  return (
    <>
      <TopBar title="לא נמצא" />
      <Page>
        <p className="mt-6 text-center text-muted">העמוד המבוקש לא נמצא.</p>
        <Link to="/" className="btn btn-primary mt-4 w-full">
          לדף הבית
        </Link>
      </Page>
    </>
  );
}
