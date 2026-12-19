import { useMemo, useRef, useState } from 'react';
import { Download, Lock, Plus, Printer, ShieldCheck, Trash2, Upload } from 'lucide-react';
import { useApp, useProfile } from '../hooks/useApp';
import { Page, ProgressBar, SectionTitle, Sheet, TopBar } from '../components/ui';
import { VOCABULARY } from '../data/vocabulary';
import { ADJECTIVES, type Adjective } from '../data/adjectives';
import { isMastered, troubleItems, status } from '../services/learningEngine';
import { readiness } from '../services/readiness';
import { daysUntilExam, formatHebDate, israelDate } from '../services/dailyPlan';
import { exportData, parseImport } from '../services/storage';
import { itemInfo } from '../features/labels';
import { MixedText } from '../features/runner/Feedback';
import type { UserProgress } from '../types';

let unlockedThisVisit = false;

function minutes(ms: number) {
  const m = Math.round(ms / 60000);
  if (m < 60) return `${m} דק׳`;
  return `${Math.floor(m / 60)} שע׳ ${m % 60} דק׳`;
}

/** Rule-based recommendations only – no invented insights */
export function parentRecommendations(p: UserProgress, examDate: string): string[] {
  const r = readiness(p);
  const out: string[] = [];
  const left = daysUntilExam(examDate);
  if (r.answered < 10) out.push('עוד אין מספיק תרגול כדי להמליץ. כדאי להתחיל באבחון הקצר (בעמוד "תרגול").');
  const notStarted = r.domains.filter((d) => d.attempts === 0);
  if (notStarted.length && r.answered >= 10) out.push(`עוד לא תורגלו: ${notStarted.map((d) => d.title).join(', ')}.`);
  const lowAcc = r.domains.filter((d) => d.accuracy != null && d.attempts >= 5 && d.accuracy < 0.7).sort((a, b) => (a.accuracy ?? 0) - (b.accuracy ?? 0));
  if (lowAcc[0]) out.push(`ב${lowAcc[0].title} אחוז ההצלחה הוא ${Math.round((lowAcc[0].accuracy ?? 0) * 100)}% – כדאי לעבור יחד על ההסבר בנושא.`);
  const hintsTotal = Object.values(p.items).reduce((s, i) => s + i.hintsUsed, 0);
  const attemptsTotal = Object.values(p.items).reduce((s, i) => s + i.attempts, 0);
  if (attemptsTotal >= 20 && hintsTotal / attemptsTotal > 0.25) out.push('יש שימוש רב ברמזים. כדאי לעודד לנסות קודם לבד – גם טעות היא חלק מהלמידה.');
  const weakWords = VOCABULARY.filter((w) => status(p.items[`vocab:${w.id}`]) === 'weak');
  if (weakWords.length >= 3) out.push(`יש ${weakWords.length} מילים שדורשות חיזוק. סבב "חזרה על מילים חלשות" לוקח כ-5 דקות.`);
  if (!p.examHistory.length && left >= 0 && left <= 2 && r.answered >= 25) out.push('כדאי לעשות מבחן לדוגמה אחד לפני המבחן האמיתי.');
  if (!out.length) out.push('התרגול מתקדם יפה. כדאי להמשיך בקצב קבוע של אימון קצר ביום.');
  return out.slice(0, 3);
}

export function ParentsScreen() {
  const [open, setOpen] = useState(unlockedThisVisit);
  const [answer, setAnswer] = useState('');
  const [err, setErr] = useState(false);
  if (!open) {
    return (
      <>
        <TopBar title="מסך הורים" />
        <Page>
          <form
            className="card mt-6 flex flex-col items-center gap-3 p-6 text-center"
            onSubmit={(e) => {
              e.preventDefault();
              if (answer.trim() === '56') {
                unlockedThisVisit = true;
                setOpen(true);
              } else setErr(true);
            }}
          >
            <Lock className="h-10 w-10 text-primary" aria-hidden />
            <h1 className="text-xl font-bold">כניסה להורים</h1>
            <p className="text-muted">כדי להיכנס, ענו על השאלה: כמה זה 7 × 8?</p>
            <input className="input-he max-w-40 text-center" inputMode="numeric" value={answer} onChange={(e) => (setAnswer(e.target.value), setErr(false))} aria-label="התשובה" />
            {err && <p className="text-sm text-bad">התשובה לא נכונה. נסו שוב.</p>}
            <button type="submit" className="btn btn-primary w-full">
              כניסה
            </button>
          </form>
        </Page>
      </>
    );
  }
  return <ParentsDashboard />;
}

function ParentsDashboard() {
  const profile = useProfile();
  const { progress, updateSettings, customAdjectives, setCustomAdjectives, replaceProgress, resetProgress, toast } = useApp();
  const r = useMemo(() => readiness(progress), [progress]);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetText, setResetText] = useState('');
  const [newAdj, setNewAdj] = useState({ en: '', he: '' });
  const fileRef = useRef<HTMLInputElement>(null);

  const vocabIds = VOCABULARY.map((w) => `vocab:${w.id}`);
  const mastered = vocabIds.filter((id) => progress.items[id] && isMastered(progress.items[id])).length;
  const practised = vocabIds.filter((id) => (progress.items[id]?.attempts ?? 0) > 0).length;
  const weakWords = VOCABULARY.filter((w) => status(progress.items[`vocab:${w.id}`]) === 'weak');
  const recurring = troubleItems(progress).filter((it) => it.errors >= 2).slice(0, 8);
  const hints = Object.values(progress.items).reduce((s, i) => s + i.hintsUsed, 0);
  const attempts = Object.values(progress.items).reduce((s, i) => s + i.attempts, 0);
  const days = Object.entries(progress.daily).sort(([a], [b]) => (a < b ? -1 : 1));
  const last7 = Array.from({ length: 7 }, (_, k) => israelDate(Date.now() - (6 - k) * 86400000)).map((d) => ({ d, v: progress.daily[d] }));
  const maxAnswered = Math.max(1, ...last7.map((x) => x.v?.answered ?? 0));
  const recs = parentRecommendations(progress, profile.settings.examDate);

  const doExport = () => {
    const blob = new Blob([exportData(profile, progress)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `english-challenge-${profile.name}-${israelDate()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('הקובץ נשמר בהורדות.', 'success');
  };

  const doImport = async (file: File) => {
    const text = await file.text();
    const res = parseImport(text);
    if (!res.ok) {
      toast(res.error, 'error');
      return;
    }
    if (!window.confirm(`לייבא את ההתקדמות של "${res.data.profile.name}"? אם הפרופיל כבר קיים במכשיר, ההתקדמות שלו תוחלף.`)) return;
    replaceProgress(res.data.profile, res.data.progress);
    toast('ההתקדמות יובאה בהצלחה.', 'success');
  };

  const addAdj = () => {
    const en = newAdj.en.trim().toLowerCase();
    const he = newAdj.he.trim();
    if (!/^[a-z]{2,15}$/.test(en) || !he) {
      toast('יש לכתוב מילה באנגלית (אותיות בלבד) ותרגום.', 'error');
      return;
    }
    if ([...ADJECTIVES, ...customAdjectives].some((a) => a.en === en)) {
      toast('המילה כבר ברשימה.', 'info');
      return;
    }
    const adj: Adjective = { en, he, custom: true };
    setCustomAdjectives([...customAdjectives, adj]);
    setNewAdj({ en: '', he: '' });
  };

  return (
    <>
      <TopBar title="מסך הורים" />
      <Page className="print-area">
        <div className="mt-2 flex items-start gap-3 rounded-2xl bg-soft p-3 text-sm leading-relaxed">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden />
          <p>
            כל הנתונים נשמרים רק בדפדפן במכשיר הזה. אין חשבון, אין שרת ואין סנכרון בין מכשירים. כדי להעביר התקדמות למכשיר אחר – ייצאו קובץ וייבאו אותו שם. זמן הפעילות נספר רק כשהאפליקציה פתוחה ויש בה פעילות.
          </p>
        </div>

        <SectionTitle>{profile.name} – סיכום</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Stat label="זמן פעילות" value={minutes(progress.activeMs)} />
          <Stat label="ימי תרגול" value={String(days.length)} />
          <Stat label="אימונים שהושלמו" value={String(progress.rounds.length)} />
          <Stat label="תרגילים" value={String(progress.totalAnswered)} />
          <Stat label="מילים בשליטה" value={`${mastered}/47`} />
          <Stat label="מילים שתורגלו" value={`${practised}/47`} />
          <Stat label="שימוש ברמזים" value={attempts ? `${Math.round((hints / attempts) * 100)}%` : '—'} />
          <Stat label="מבחנים" value={String(progress.examHistory.length)} />
        </div>

        <SectionTitle>מוכנות למבחן</SectionTitle>
        <div className="card p-4">
          {r.enoughData ? (
            <p>
              מוכנות משוערת: <b>{r.readiness}%</b> · כיסוי החומר: <b>{r.coverage}%</b> · הצלחה בשאלות שנענו: <b>{r.accuracy ?? 0}%</b>
            </p>
          ) : (
            <p>עוד לא תרגלנו מספיק כדי להעריך את המוכנות. כיסוי החומר עד עכשיו: {r.coverage}%.</p>
          )}
          <p className="mt-1 text-xs text-muted">המדד מבוסס על תרגול בפועל של החומר הנדרש בלבד. זה לא חיזוי של הציון במבחן.</p>
          <ul className="mt-3 grid gap-2">
            {r.domains.map((d) => (
              <li key={d.id} className="flex items-center gap-3 text-sm">
                <span className="w-28 shrink-0 font-semibold">{d.title}</span>
                <ProgressBar value={d.score} label={d.title} />
                <span className="w-24 shrink-0 text-end text-xs text-muted">{d.accuracy == null ? 'לא תורגל' : `${Math.round(d.accuracy * 100)}% הצלחה`}</span>
              </li>
            ))}
          </ul>
        </div>

        <SectionTitle>3 המלצות</SectionTitle>
        <ol className="card list-inside list-decimal space-y-2 p-4 leading-relaxed">
          {recs.map((x) => (
            <li key={x}>
              <MixedText text={x} />
            </li>
          ))}
        </ol>

        <SectionTitle>פעילות ב-7 הימים האחרונים</SectionTitle>
        <div className="card flex h-40 items-end justify-between gap-2 p-4" role="img" aria-label="מספר תרגילים בכל יום בשבוע האחרון">
          {last7.map(({ d, v }) => (
            <div key={d} className="flex flex-1 flex-col items-center gap-1">
              <span className="text-xs font-semibold">{v?.answered ?? 0}</span>
              <div className="w-full rounded-t-lg bg-primary" style={{ height: `${((v?.answered ?? 0) / maxAnswered) * 80 + 2}px` }} />
              <span className="text-[0.65rem] text-muted">{d.slice(8)}/{d.slice(5, 7)}</span>
            </div>
          ))}
        </div>

        {weakWords.length > 0 && (
          <>
            <SectionTitle>מילים שדורשות חיזוק</SectionTitle>
            <p className="card p-4" dir="ltr">
              <span className="font-en">{weakWords.map((w) => w.en).join(' · ')}</span>
            </p>
          </>
        )}

        {recurring.length > 0 && (
          <>
            <SectionTitle>טעויות שחוזרות</SectionTitle>
            <ul className="card divide-y divide-[#efedf6]">
              {recurring.map((it) => (
                <li key={it.id} className="flex items-center justify-between gap-2 px-4 py-2 text-sm">
                  <MixedText text={itemInfo(it.id).title} />
                  <span className="shrink-0 text-muted">{it.errors} טעויות</span>
                </li>
              ))}
            </ul>
          </>
        )}

        {progress.examHistory.length > 0 && (
          <>
            <SectionTitle>תוצאות מבחנים לדוגמה</SectionTitle>
            <ul className="card divide-y divide-[#efedf6]">
              {progress.examHistory.map((e) => (
                <li key={e.at} className="flex items-center justify-between px-4 py-2 text-sm">
                  <span>{e.examId === 'quick' ? 'מבחן קצר' : `מבחן ${e.examId}`}</span>
                  <span className="text-muted">{new Date(e.at).toLocaleDateString('he-IL')}</span>
                  <b>{e.score}</b>
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="no-print">
          <SectionTitle>תאריך המבחן</SectionTitle>
          <div className="card flex flex-wrap items-center gap-3 p-4">
            <input
              type="date"
              className="input-he max-w-48"
              value={profile.settings.examDate}
              onChange={(e) => e.target.value && updateSettings({ examDate: e.target.value })}
              aria-label="תאריך המבחן"
            />
            <span className="text-sm text-muted">{formatHebDate(profile.settings.examDate)}</span>
          </div>

          <SectionTitle>מילות תיאור לתרגול כתיבה</SectionTitle>
          <div className="card p-4">
            <p className="text-sm text-muted">מילות הליבה מעמוד 13 קבועות. אפשר להוסיף מילים מהמחברת:</p>
            <div className="mt-2 flex flex-wrap gap-2" dir="ltr">
              {ADJECTIVES.map((a) => (
                <span key={a.en} className={`chip ${a.core ? 'bg-soft text-primary-ink' : 'bg-[#EEEDF4] text-muted'}`}>
                  <span className="font-en">{a.en}</span>
                </span>
              ))}
              {customAdjectives.map((a) => (
                <span key={a.en} className="chip bg-mint text-ink">
                  <span className="font-en">{a.en}</span> · {a.he}
                  <button type="button" className="grid h-8 w-8 place-items-center" aria-label={`הסרת ${a.en}`} onClick={() => setCustomAdjectives(customAdjectives.filter((x) => x.en !== a.en))}>
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </span>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-[1fr_1fr_auto] gap-2">
              <input className="input-en !text-base" dir="ltr" placeholder="English" value={newAdj.en} onChange={(e) => setNewAdj({ ...newAdj, en: e.target.value })} aria-label="מילה באנגלית" autoCapitalize="none" />
              <input className="input-he" placeholder="תרגום" value={newAdj.he} onChange={(e) => setNewAdj({ ...newAdj, he: e.target.value })} aria-label="תרגום לעברית" />
              <button type="button" className="btn btn-soft !min-h-12 !px-3" onClick={addAdj} aria-label="הוספה">
                <Plus className="h-5 w-5" aria-hidden />
              </button>
            </div>
          </div>

          <SectionTitle>גיבוי והדפסה</SectionTitle>
          <div className="grid gap-2 sm:grid-cols-3">
            <button type="button" className="btn btn-soft" onClick={doExport}>
              <Download className="h-5 w-5" aria-hidden /> ייצוא התקדמות
            </button>
            <button type="button" className="btn btn-soft" onClick={() => fileRef.current?.click()}>
              <Upload className="h-5 w-5" aria-hidden /> ייבוא מקובץ
            </button>
            <button type="button" className="btn btn-soft" onClick={() => window.print()}>
              <Printer className="h-5 w-5" aria-hidden /> הדפסת סיכום
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void doImport(f);
                e.target.value = '';
              }}
            />
          </div>

          <SectionTitle>איפוס</SectionTitle>
          <button type="button" className="btn btn-ghost w-full !text-bad" onClick={() => setResetOpen(true)}>
            <Trash2 className="h-5 w-5" aria-hidden /> איפוס ההתקדמות של {profile.name}
          </button>
        </div>
      </Page>

      <Sheet open={resetOpen} onClose={() => setResetOpen(false)} title="איפוס התקדמות">
        <p className="leading-relaxed">
          כל ההתקדמות של <b>{profile.name}</b> תימחק מהמכשיר: מילים, הישגים, מבחנים וזמני תרגול. אי אפשר לבטל את הפעולה. מומלץ לייצא קובץ גיבוי לפני כן.
        </p>
        <p className="mt-3 text-sm">
          כדי לאשר, כתבו <b>איפוס</b>:
        </p>
        <input className="input-he mt-1" value={resetText} onChange={(e) => setResetText(e.target.value)} aria-label="אישור איפוס" />
        <button
          type="button"
          className="btn mt-3 w-full bg-bad text-white disabled:opacity-40"
          disabled={resetText.trim() !== 'איפוס'}
          onClick={() => {
            resetProgress();
            setResetOpen(false);
            setResetText('');
            toast('ההתקדמות אופסה.', 'info');
          }}
        >
          מחיקת ההתקדמות
        </button>
      </Sheet>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-3">
      <b className="block text-xl">
        <bdi>{value}</bdi>
      </b>
      <span className="text-xs text-muted">{label}</span>
    </div>
  );
}
