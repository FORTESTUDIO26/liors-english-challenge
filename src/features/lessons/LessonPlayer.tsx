import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, ChevronLeft, Dumbbell, GraduationCap, Plus, X } from 'lucide-react';
import { useApp } from '../../hooks/useApp';
import { Page, ProgressBar, TopBar } from '../../components/ui';
import { Mascot } from '../../components/illustrations/Mascot';
import { stop } from '../../services/audio';
import { MixedText } from '../runner/Feedback';
import { BlockView } from './Blocks';
import { LessonArt } from './LessonArt';
import { STAGE_TITLES, type Lesson } from './model';
import { LESSON_BY_ID, LESSONS_FOR_TOPIC, lessonForQuestion } from './registry';
import { CHAPTERS } from '../../data/vocabulary';
import type { Skill } from '../../types';

/* ------------------------------ one screen ------------------------------ */

function ScreenBody({ lesson, index }: { lesson: Lesson; index: number }) {
  const { t } = useApp();
  const screen = lesson.screens[index];
  const [extra, setExtra] = useState(0);
  const more = screen.more ?? [];
  const guided = screen.stage === 5;
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-2xl font-extrabold leading-snug">
        <MixedText text={t(screen.title)} />
      </h2>
      {screen.blocks.map((b, i) => (
        <BlockView key={i} block={b} guided={guided} />
      ))}
      {more.slice(0, extra).map((set, si) => (
        <section key={`m${si}`} className="anim-rise flex flex-col gap-4 border-t-2 border-dashed border-[#e4e1f0] pt-4" aria-label={`דוגמה נוספת ${si + 1}`}>
          {set.map((b, i) => (
            <BlockView key={i} block={b} guided={guided} />
          ))}
        </section>
      ))}
      {extra < more.length && (
        <button type="button" className="btn btn-soft self-center" onClick={() => setExtra((n) => n + 1)}>
          <Plus className="h-5 w-5" aria-hidden /> אפשר עוד דוגמה?
        </button>
      )}
    </div>
  );
}

/* ------------------------------ the lesson frame (route or overlay) ------------------------------ */

function LessonFrame({
  lesson,
  index,
  go,
  onClose,
  closeLabel,
  practice,
}: {
  lesson: Lesson;
  index: number;
  go: (i: number) => void;
  onClose: () => void;
  closeLabel: string;
  /** "מעבר לתרגול": a link, or a button that closes the lesson (when opened from a practice) */
  practice: { to: string } | { onClick: () => void; label: string };
}) {
  const { t } = useApp();
  const screen = lesson.screens[index];
  const total = lesson.screens.length;
  const last = index === total - 1;
  const head = useRef<HTMLDivElement>(null);
  useEffect(() => {
    stop();
    head.current?.focus();
  }, [index]);

  const practiceBtn = (cls: string, label = 'מעבר לתרגול') =>
    'to' in practice ? (
      <Link to={practice.to} replace className={cls}>
        <Dumbbell className="h-5 w-5" aria-hidden /> {label}
      </Link>
    ) : (
      <button type="button" className={cls} onClick={practice.onClick}>
        <Dumbbell className="h-5 w-5" aria-hidden /> {practice.label}
      </button>
    );

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-4 safe-top">
      <div className="sticky top-0 z-20 -mx-4 bg-bg/95 px-4 pb-2 pt-3 backdrop-blur">
        <div className="flex items-center gap-2">
          <button type="button" className="btn btn-ghost !min-h-12 !w-12 !p-0" onClick={onClose} aria-label={closeLabel}>
            <X className="h-6 w-6" aria-hidden />
          </button>
          <p className="min-w-0 flex-1 truncate font-bold">
            <MixedText text={t(lesson.title)} />
          </p>
          {practiceBtn('btn btn-ghost !min-h-11 !px-3 text-sm', 'מעבר לתרגול')}
        </div>
        <div className="mt-1 flex items-center gap-3">
          <ProgressBar value={(index + 1) / total} label="התקדמות בשיעור" tone="ribbon" />
          <span className="shrink-0 text-sm font-semibold text-muted" aria-live="polite">
            מסך {index + 1} מתוך {total}
          </span>
        </div>
      </div>

      <div ref={head} tabIndex={-1} className="mb-1 mt-2 outline-none">
        <span className="chip bg-soft text-primary-ink">
          שלב {screen.stage} מתוך 7 · {STAGE_TITLES[screen.stage - 1]}
        </span>
      </div>

      <div key={index} className="anim-rise flex-1 pb-36 pt-2">
        <ScreenBody lesson={lesson} index={index} />
        {last && (
          <div className="card mt-6 flex flex-col items-center gap-3 p-5 text-center">
            <p className="text-xl font-extrabold">{t('{סיימת|סיימת|סיימתם} את השיעור!')}</p>
            <p className="text-muted">{t('עכשיו הזמן לתרגל. אפשר תמיד לחזור לשיעור הזה.')}</p>
            <button type="button" className="btn btn-ghost" onClick={() => go(0)}>
              חזרה לתחילת השיעור
            </button>
          </div>
        )}
      </div>

      <div className="safe-bottom sticky bottom-0 -mx-4 mt-auto grid grid-cols-[auto_1fr] gap-2 bg-gradient-to-t from-bg via-bg to-transparent px-4 pb-3 pt-6">
        <button type="button" className="btn btn-soft !px-4" onClick={() => go(index - 1)} disabled={index === 0}>
          <ArrowRight className="h-5 w-5" aria-hidden /> חזרה
        </button>
        {last ? (
          practiceBtn('btn btn-primary', 'to' in practice ? lesson.practiceLabel : practice.label)
        ) : (
          <button type="button" className="btn btn-primary" onClick={() => go(index + 1)}>
            הבנתי, ממשיכים <ArrowLeft className="h-5 w-5" aria-hidden />
          </button>
        )}
      </div>
    </div>
  );
}

/* ------------------------------ route: /lesson/:id ------------------------------ */

export function LessonScreen() {
  const { id = '' } = useParams();
  const [params, setParams] = useSearchParams();
  const nav = useNavigate();
  const lesson = LESSON_BY_ID[id];
  if (!lesson) {
    return (
      <>
        <TopBar title="השיעור לא נמצא" />
        <Page>
          <Link to="/learn" className="btn btn-primary mt-6 w-full">
            לנושאי הלמידה
          </Link>
        </Page>
      </>
    );
  }
  const index = Math.min(lesson.screens.length - 1, Math.max(0, Number(params.get('s') ?? 0) || 0));
  const go = (i: number) => {
    const next = new URLSearchParams(params);
    next.set('s', String(Math.min(lesson.screens.length - 1, Math.max(0, i))));
    setParams(next, { replace: true });
    window.scrollTo(0, 0);
  };
  return (
    <LessonFrame
      lesson={lesson}
      index={index}
      go={go}
      onClose={() => (window.history.length > 1 ? nav(-1) : nav(lesson.topic))}
      closeLabel="יציאה מהשיעור"
      practice={{ to: lesson.practice }}
    />
  );
}

/* ------------------------------ overlay (from inside a practice) ------------------------------ */

export function LessonOverlay({ lesson, onClose }: { lesson: Lesson; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    stop();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
      stop();
    };
  }, [onClose]);
  return (
    <div ref={box} className="fixed inset-0 z-50 overflow-y-auto bg-bg" role="dialog" aria-modal="true" aria-label="הסבר">
      <LessonFrame
        lesson={lesson}
        index={index}
        go={(i) => {
          setIndex(Math.min(lesson.screens.length - 1, Math.max(0, i)));
          box.current?.scrollTo(0, 0);
        }}
        onClose={onClose}
        closeLabel="סגירת ההסבר וחזרה לשאלה"
        practice={{ onClick: onClose, label: 'חזרה לשאלה' }}
      />
    </div>
  );
}

/** small "אני צריכה הסבר" button for regular practice (never shown in a mock exam) */
export function LessonHelp({ question, lessonId }: { question?: { skill: Skill; itemId: string }; lessonId?: string }) {
  const { t } = useApp();
  const [open, setOpen] = useState(false);
  const lesson = lessonId ? LESSON_BY_ID[lessonId] : question ? lessonForQuestion(question) : undefined;
  if (!lesson) return null;
  return (
    <>
      <button type="button" className="btn btn-soft !min-h-10 self-center !px-4 text-sm" onClick={() => setOpen(true)}>
        <GraduationCap className="h-4 w-4" aria-hidden /> {t('{אני צריך הסבר|אני צריכה הסבר|אנחנו צריכים הסבר}')}
      </button>
      {open && <LessonOverlay lesson={lesson} onClose={() => setOpen(false)} />}
    </>
  );
}

/* ------------------------------ entry card on each topic screen ------------------------------ */

function LessonRow({ lesson }: { lesson: Lesson }) {
  const { t } = useApp();
  return (
    <Link to={`/lesson/${lesson.id}`} className="flex min-h-16 items-center gap-3 rounded-2xl bg-soft p-3">
      <LessonArt name={lesson.art} className="h-12 w-12" />
      <span className="min-w-0 flex-1">
        <span className="block font-bold">
          <MixedText text={t(lesson.title)} />
        </span>
        <span className="block text-sm text-muted">
          <MixedText text={t(lesson.desc)} />
        </span>
      </span>
      <ChevronLeft className="h-5 w-5 shrink-0 text-muted" aria-hidden />
    </Link>
  );
}

export function LessonEntry({ topic }: { topic: string }) {
  const { t, profile } = useApp();
  const lessons = LESSONS_FOR_TOPIC[topic] ?? [];
  if (!lessons.length) return null;
  const vocab = topic === '/vocab';
  const single = lessons.length === 1;
  const practiceTo = vocab ? '/run/vocab' : lessons[0].practice;
  return (
    <section className="card mt-3 flex flex-col gap-3 p-4" aria-label="לומדים מההתחלה">
      <div className="flex items-center gap-3">
        <Mascot theme={profile?.theme} mood="happy" className="h-14 w-14 shrink-0" />
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-extrabold">לומדים מההתחלה</h2>
          <p className="text-sm text-muted">{t('שיעור קצר צעד אחרי צעד – גם אם {אתה פוגש|את פוגשת|אתם פוגשים} את הנושא בפעם הראשונה.')}</p>
        </div>
      </div>
      {single ? (
        <Link to={`/lesson/${lessons[0].id}`} className="btn btn-primary w-full">
          <BookOpen className="h-5 w-5" aria-hidden /> לומדים מההתחלה
        </Link>
      ) : vocab ? (
        <div className="grid gap-2">
          {CHAPTERS.map((ch) => (
            <div key={ch.page} className="flex flex-wrap items-center gap-2">
              <span className="w-24 shrink-0 text-sm font-bold">עמוד {ch.page}</span>
              {lessons
                .filter((l) => l.id.startsWith(`vocab-${ch.page}-`))
                .map((l) => (
                  <Link key={l.id} to={`/lesson/${l.id}`} className="btn btn-soft !min-h-11 flex-1 !px-3 text-sm">
                    <BookOpen className="h-4 w-4" aria-hidden /> קבוצה {l.id.split('-')[2]}
                  </Link>
                ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-2">
          {lessons.map((l) => (
            <LessonRow key={l.id} lesson={l} />
          ))}
        </div>
      )}
      <Link to={practiceTo} className="btn btn-ghost w-full text-sm">
        {t('{מכיר|מכירה|מכירים} כבר את החומר? ישר לתרגול')}
      </Link>
    </section>
  );
}

