import { Link, useNavigate } from 'react-router-dom';
import { useMemo, useState } from 'react';
import { CalendarDays, CheckCircle2, ChevronLeft, Clock, Download, Play, Smartphone, Users, Volume2 } from 'lucide-react';
import { useApp, useProfile } from '../hooks/useApp';
import { Mascot } from '../components/illustrations/Mascot';
import { Illustration } from '../components/illustrations/Illustration';
import { Page, ProgressBar, Ring, SectionTitle, Sheet, StatusBadge } from '../components/ui';
import { buildPlan, daysUntilExam, formatHebDate, greeting, israelDate, nextTask } from '../services/dailyPlan';
import { readiness } from '../services/readiness';
import { TRACKS, trackStats } from '../features/tracks';
import { isIOS, isStandalone, useInstallPrompt } from '../components/PwaPrompts';
import { AudioCheck } from '../components/AudioCheck';

export function Home() {
  const profile = useProfile();
  const { progress, t, ui, setUi, logout } = useApp();
  const nav = useNavigate();
  const now = Date.now();
  const plan = useMemo(() => buildPlan(progress, profile.settings.examDate, profile.settings.sessionMinutes, now), [progress, profile.settings, now]);
  const r = useMemo(() => readiness(progress), [progress]);
  const days = daysUntilExam(profile.settings.examDate, now);
  const next = nextTask(plan);
  const todayDone = plan.today.filter((x) => plan.done.includes(x.id)).length;
  const todayMinutes = Math.round((progress.daily[israelDate(now)]?.ms ?? 0) / 60000);
  const [showInstall, setShowInstall] = useState(false);
  const [showAudio, setShowAudio] = useState(false);
  const install = useInstallPrompt();
  const plannedMin = plan.today.reduce((s, x) => s + x.minutes, 0);

  const startLabel = t('{התחל|התחילי|התחילו} את האימון היומי');

  return (
    <>
      <section className="hero safe-top relative overflow-hidden rounded-b-[2rem] pb-7">
        <svg className="pointer-events-none absolute -left-10 top-6 h-40 w-72 opacity-40" viewBox="0 0 300 120" aria-hidden>
          <path d="M10 90 C 60 10, 110 120, 160 50 S 250 20, 290 70" stroke="var(--c-ribbon)" strokeWidth="6" fill="none" strokeLinecap="round" />
        </svg>
        <div className="mx-auto max-w-2xl px-5 pt-5">
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-white/80">{greeting(now)},</p>
                <button
                  type="button"
                  className="flex min-h-11 items-center gap-1.5 rounded-full bg-white/20 px-3 text-sm font-semibold text-white transition active:scale-95"
                  onClick={() => {
                    logout();
                    nav('/welcome', { replace: true });
                  }}
                  aria-label={`החלפת פרופיל (כרגע: ${profile.name})`}
                >
                  <Users className="h-4 w-4" aria-hidden /> החלפת פרופיל
                </button>
              </div>
              <h1 className="truncate text-3xl font-extrabold">היי {profile.name}!</h1>
              <p className="mt-1 text-white/90">
                {days > 0
                  ? t(`היום {מחכות לך|מחכות לך|מחכות לכם} ${plan.today.length} משימות קצרות.`)
                  : days === 0
                    ? 'היום המבחן! חזרה קצרה ובהצלחה.'
                    : t('המבחן {מאחוריך|מאחורייך|מאחוריכם} – אפשר להמשיך לתרגל בכיף.')}
              </p>
              {days >= 0 && (
                <p className="mt-0.5 flex items-center gap-1.5 text-sm text-white/80">
                  <Clock className="h-4 w-4" aria-hidden /> זמן האימון המתוכנן: {plannedMin} דקות
                </p>
              )}
            </div>
            <Mascot theme={profile.theme} className="h-20 w-20" float mood={todayDone && todayDone === plan.today.length ? 'cheer' : 'happy'} />
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-white/12 p-3 backdrop-blur" style={{ background: 'rgba(255,255,255,.12)' }}>
              <CalendarDays className="mx-auto h-5 w-5 text-white/80" aria-hidden />
              <p className="mt-1 text-2xl font-extrabold">{days > 0 ? days : days === 0 ? 'היום' : '—'}</p>
              <p className="text-xs text-white/80">{days > 0 ? 'ימים למבחן' : days === 0 ? 'יום המבחן' : 'תרגול חופשי'}</p>
            </div>
            <div className="flex flex-col items-center rounded-2xl p-2" style={{ background: 'rgba(255,255,255,.12)' }}>
              <Ring value={r.enoughData ? r.readiness / 100 : 0} size={54} stroke={6} light label="מדד מוכנות">
                <span className="text-sm font-extrabold">{r.enoughData ? `${r.readiness}%` : '–'}</span>
              </Ring>
              <p className="mt-1 text-xs text-white/80">מדד מוכנות</p>
            </div>
            <div className="rounded-2xl p-3" style={{ background: 'rgba(255,255,255,.12)' }}>
              <p className="text-2xl font-extrabold">
                {todayDone}/{plan.today.length}
              </p>
              <p className="text-xs text-white/80">משימות היום</p>
              <ProgressBar value={plan.today.length ? todayDone / plan.today.length : 0} tone="white" className="mt-2" label="התקדמות יומית" />
            </div>
          </div>
          {!r.enoughData && <p className="mt-2 text-center text-xs text-white/75">עוד לא תרגלנו מספיק כדי להעריך את המוכנות.</p>}
        </div>
      </section>

      <Page className="-mt-5">
        <button
          type="button"
          onClick={() => next && nav(withTask(next.route, next.id))}
          disabled={!next}
          className="btn btn-primary relative z-10 w-full !min-h-16 !rounded-[1.25rem] text-lg shadow-[var(--shadow-pop)]"
        >
          <Play className="h-6 w-6" aria-hidden fill="currentColor" />
          {next ? startLabel : t('כל המשימות להיום הושלמו – כל הכבוד!')}
        </button>
        {next && (
          <p className="mt-2 text-center text-sm text-muted">
            המשימה הבאה: <strong className="text-ink">{next.title}</strong> · כ-{next.minutes} דק׳
          </p>
        )}

        <div className="card mt-5 p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">{plan.title}</h2>
            <span className="text-xs text-muted">{todayMinutes} דק׳ למידה היום</span>
          </div>
          <ol className="mt-3 flex flex-col gap-1">
            {plan.today.map((task, i) => {
              const done = plan.done.includes(task.id);
              return (
                <li key={task.id}>
                  <Link to={withTask(task.route, task.id)} className="flex min-h-12 items-center gap-3 rounded-xl px-2 py-2 hover:bg-soft">
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${done ? 'bg-ok text-white' : 'bg-soft text-primary'}`}>
                      {done ? <CheckCircle2 className="h-5 w-5" aria-label="הושלם" /> : i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block font-semibold ${done ? 'text-muted line-through' : ''}`}>{task.title}</span>
                      <span className="block truncate text-xs text-muted">{task.subtitle}</span>
                    </span>
                    <span className="text-xs text-muted">{task.minutes} דק׳</span>
                  </Link>
                </li>
              );
            })}
          </ol>
          <p className="mt-2 text-xs text-muted">
            המבחן: {formatHebDate(profile.settings.examDate)}. אפשר לשנות את התאריך ואת זמן האימון בפרופיל.
          </p>
        </div>

        {!ui.audioChecked && (
          <button type="button" className="card mt-4 flex w-full items-center gap-3 p-4 text-start" onClick={() => setShowAudio(true)}>
            <span className="grid h-11 w-11 place-items-center rounded-full bg-soft text-primary">
              <Volume2 className="h-5 w-5" aria-hidden />
            </span>
            <span className="flex-1">
              <span className="block font-bold">בדיקת שמע</span>
              <span className="block text-sm text-muted">{t('{ודא|ודאי|ודאו} שהקול באנגלית נשמע טוב')}</span>
            </span>
            <ChevronLeft className="h-5 w-5 text-muted" aria-hidden />
          </button>
        )}

        {!ui.installDismissed && !isStandalone() && (
          <div className="mt-4 flex items-center gap-3 rounded-[1.25rem] border border-dashed border-accent/40 bg-white/70 p-4">
            <Smartphone className="h-6 w-6 shrink-0 text-accent" aria-hidden />
            <p className="flex-1 text-sm">{t('אפשר להתקין את האפליקציה במסך הבית ולפתוח אותה כמו אפליקציה רגילה.')}</p>
            <button type="button" className="btn btn-soft !min-h-11 !px-3 text-sm" onClick={() => setShowInstall(true)}>
              איך?
            </button>
            <button type="button" className="btn btn-ghost !min-h-11 !px-2 text-sm" onClick={() => setUi({ installDismissed: true })} aria-label="לא עכשיו">
              ✕
            </button>
          </div>
        )}

        <SectionTitle>מסלולי הלמידה</SectionTitle>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {TRACKS.map((track) => {
            const s = trackStats(progress, track);
            return (
              <li key={track.id}>
                <Link to={track.route} className="card flex items-center gap-3 p-3 transition active:scale-[.99]">
                  <Illustration name={track.art} className="h-16 w-16" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold leading-tight">{t(track.title)}</span>
                    <span className="block truncate text-xs text-muted">{track.desc}</span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-2">
                      <StatusBadge status={s.status} />
                    </span>
                    {track.domain && <ProgressBar value={s.progress} className="mt-2" label={`התקדמות ב${t(track.title)}`} />}
                    <span className="mt-1 block text-xs text-muted">{t(s.label)}</span>
                  </span>
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-soft text-primary" aria-hidden>
                    <ChevronLeft className="h-5 w-5" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Page>

      <Sheet open={showInstall} onClose={() => setShowInstall(false)} title="התקנה במסך הבית">
        <div className="flex flex-col gap-4 text-base leading-relaxed">
          {install.canPrompt && (
            <button type="button" className="btn btn-primary" onClick={() => install.prompt().then(() => setShowInstall(false))}>
              <Download className="h-5 w-5" aria-hidden /> התקנה עכשיו
            </button>
          )}
          <div className={isIOS() ? 'order-first' : ''}>
            <h3 className="font-bold">באייפון / אייפד</h3>
            <ol className="mt-1 list-decimal ps-5 text-muted">
              <li>פותחים את האתר ב-Safari.</li>
              <li>לוחצים על כפתור השיתוף (ריבוע עם חץ למעלה).</li>
              <li>בוחרים "הוספה למסך הבית" ולוחצים "הוסף".</li>
            </ol>
          </div>
          <div>
            <h3 className="font-bold">באנדרואיד</h3>
            <ol className="mt-1 list-decimal ps-5 text-muted">
              <li>פותחים את האתר ב-Chrome.</li>
              <li>לוחצים על תפריט שלוש הנקודות.</li>
              <li>בוחרים "התקנת אפליקציה" או "הוספה למסך הבית".</li>
            </ol>
          </div>
          <p className="text-sm text-muted">אחרי ההתקנה האפליקציה עובדת גם בלי אינטרנט. ההקראה בלי אינטרנט תלויה בקולות שמותקנים במכשיר.</p>
        </div>
      </Sheet>

      <Sheet open={showAudio} onClose={() => setShowAudio(false)} title="בדיקת שמע">
        <AudioCheck
          onDone={() => {
            setUi({ audioChecked: true });
            setShowAudio(false);
          }}
        />
      </Sheet>
    </>
  );
}

export function withTask(route: string, taskId: string): string {
  return route + (route.includes('?') ? '&' : '?') + `task=${encodeURIComponent(taskId)}`;
}
