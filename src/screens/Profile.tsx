import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Award, ChevronLeft, Headphones, Lock, Pencil, Star, Users } from 'lucide-react';
import type { Gender, Settings } from '../types';
import { useApp, useProfile } from '../hooks/useApp';
import { Page, ProgressBar, SectionTitle, Sheet, TopBar } from '../components/ui';
import { Mascot, Medal } from '../components/illustrations/Mascot';
import { AudioCheck } from '../components/AudioCheck';
import { THEMES } from './Welcome';
import { ACHIEVEMENTS, level } from '../services/achievements';

const GENDERS: { id: Gender; label: string }[] = [
  { id: 'f', label: 'פנייה בלשון נקבה' },
  { id: 'm', label: 'פנייה בלשון זכר' },
  { id: 'n', label: 'פנייה ניטרלית' },
];
const MINUTES: Settings['sessionMinutes'][] = [5, 10, 15, 20, 30];
const SCALES: { v: Settings['textScale']; label: string }[] = [
  { v: 1, label: 'רגיל' },
  { v: 1.15, label: 'גדול' },
  { v: 1.3, label: 'גדול מאוד' },
];

function Toggle({ label, desc, on, onChange }: { label: string; desc?: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex min-h-14 items-center justify-between gap-3 px-4 py-2">
      <span>
        <span className="block font-semibold">{label}</span>
        {desc && <span className="block text-xs text-muted">{desc}</span>}
      </span>
      <input type="checkbox" role="switch" className="toggle" checked={on} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

export function ProfileScreen() {
  const profile = useProfile();
  const { progress, updateProfile, updateSettings, logout, t } = useApp();
  const nav = useNavigate();
  const [audio, setAudio] = useState(false);
  const [editName, setEditName] = useState(false);
  const [name, setName] = useState(profile.name);
  const lv = level(progress.xp);
  const earned = ACHIEVEMENTS.filter((a) => progress.achievements[a.id]).length;
  const s = profile.settings;

  return (
    <>
      <TopBar title="פרופיל" back={false} />
      <Page>
        <div className="hero mt-2 flex items-center gap-4 rounded-[1.5rem] p-5 text-white">
          <Mascot theme={profile.theme} className="h-20 w-20" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-2xl font-extrabold">{profile.name}</h1>
              <button type="button" className="grid h-11 w-11 place-items-center rounded-full bg-white/20" onClick={() => setEditName(true)} aria-label="שינוי השם">
                <Pencil className="h-4 w-4" aria-hidden />
              </button>
            </div>
            <p className="text-sm opacity-90">
              שלב {lv.level} · {progress.xp} נקודות ניסיון
            </p>
            <ProgressBar value={lv.into / lv.need} tone="white" className="mt-2" label="התקדמות לשלב הבא" />
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="card flex items-center gap-3 p-3">
            <Star className="h-8 w-8 fill-[#FFC94D] text-[#E0A800]" aria-hidden />
            <span>
              <b className="block text-xl">{progress.stars}</b>
              <span className="text-xs text-muted">כוכבים</span>
            </span>
          </div>
          <Link to="/achievements" className="card flex items-center gap-3 p-3">
            <Medal className="h-9 w-9" tone="gold" />
            <span>
              <b className="block text-xl">
                {earned}/{ACHIEVEMENTS.length}
              </b>
              <span className="text-xs text-muted">הישגים</span>
            </span>
          </Link>
        </div>

        <SectionTitle>איך לפנות {t('{אליך|אלייך|אליכם}')}?</SectionTitle>
        <div className="grid gap-2" role="radiogroup" aria-label="לשון פנייה">
          {GENDERS.map((g) => (
            <button key={g.id} type="button" role="radio" aria-checked={profile.gender === g.id} className="option !min-h-12" data-state={profile.gender === g.id ? 'selected' : undefined} onClick={() => updateProfile({ gender: g.id })}>
              {g.label}
            </button>
          ))}
        </div>

        <SectionTitle>עיצוב</SectionTitle>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="ערכת עיצוב">
          {THEMES.map((th) => (
            <button
              key={th.id}
              type="button"
              role="radio"
              aria-checked={profile.theme === th.id}
              className="option !flex-col !items-center !gap-2 !p-3 !text-center"
              data-state={profile.theme === th.id ? 'selected' : undefined}
              onClick={() => updateProfile({ theme: th.id })}
            >
              <span className="flex gap-1" aria-hidden>
                {th.colors.map((c) => (
                  <span key={c} className="h-5 w-5 rounded-full border border-black/5" style={{ background: c }} />
                ))}
              </span>
              <span className="text-sm font-semibold leading-tight">{th.nameHe}</span>
            </button>
          ))}
        </div>

        <SectionTitle>זמן אימון יומי</SectionTitle>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="דקות אימון">
          {MINUTES.map((m) => (
            <button key={m} type="button" role="radio" aria-checked={s.sessionMinutes === m} className="chip !min-h-11 !px-4" data-on={s.sessionMinutes === m} onClick={() => updateSettings({ sessionMinutes: m })}>
              {m} דקות
            </button>
          ))}
        </div>

        <SectionTitle>הגדרות</SectionTitle>
        <div className="card divide-y divide-[#efedf6]">
          <Toggle label="צלילים" desc="צליל קצר לתשובה נכונה ובסיום" on={s.sound} onChange={(v) => updateSettings({ sound: v })} />
          <Toggle
            label="מחסן מילים"
            desc="במקומות שצריך לכתוב: מילים נכונות ולא נכונות לבחירה"
            on={s.wordBank !== false}
            onChange={(v) => updateSettings({ wordBank: v })}
          />
          <Toggle label="אנימציות" desc="אפשר לכבות לתצוגה רגועה יותר" on={s.animations} onChange={(v) => updateSettings({ animations: v })} />
          <div className="px-4 py-3">
            <p className="mb-2 font-semibold">גודל טקסט</p>
            <div className="flex flex-wrap gap-2">
              {SCALES.map((x) => (
                <button key={x.v} type="button" className="chip !min-h-11 !px-4" data-on={s.textScale === x.v} aria-pressed={s.textScale === x.v} onClick={() => updateSettings({ textScale: x.v })}>
                  {x.label}
                </button>
              ))}
            </div>
          </div>
          <button type="button" className="flex min-h-14 w-full items-center gap-3 px-4 text-start font-semibold" onClick={() => setAudio(true)}>
            <Headphones className="h-5 w-5 text-primary" aria-hidden /> <span className="flex-1">קול ומהירות הקראה</span>
            <ChevronLeft className="h-5 w-5 text-muted" aria-hidden />
          </button>
        </div>

        <SectionTitle>עוד</SectionTitle>
        <div className="card divide-y divide-[#efedf6]">
          <Link to="/achievements" className="flex min-h-14 items-center gap-3 px-4 font-semibold">
            <Award className="h-5 w-5 text-primary" aria-hidden /> <span className="flex-1">ההישגים שלי</span>
            <ChevronLeft className="h-5 w-5 text-muted" aria-hidden />
          </Link>
          <Link to="/parents" className="flex min-h-14 items-center gap-3 px-4 font-semibold">
            <Lock className="h-5 w-5 text-primary" aria-hidden /> <span className="flex-1">מסך הורים</span>
            <ChevronLeft className="h-5 w-5 text-muted" aria-hidden />
          </Link>
          <button
            type="button"
            className="flex min-h-14 w-full items-center gap-3 px-4 text-start font-semibold"
            onClick={() => {
              logout();
              nav('/welcome', { replace: true });
            }}
          >
            <Users className="h-5 w-5 text-primary" aria-hidden /> <span className="flex-1">החלפת משתמש / פרופיל חדש</span>
            <ChevronLeft className="h-5 w-5 text-muted" aria-hidden />
          </button>
        </div>
        <p className="mt-4 text-center text-xs text-muted">כל המידע נשמר רק במכשיר הזה. אין הרשמה ואין שליחת מידע.</p>
      </Page>

      <Sheet open={audio} onClose={() => setAudio(false)} title="קול ומהירות">
        <AudioCheck onDone={() => setAudio(false)} />
      </Sheet>
      <Sheet open={editName} onClose={() => setEditName(false)} title="שינוי השם">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const n = name.trim().slice(0, 20);
            if (!n) return;
            updateProfile({ name: n });
            setEditName(false);
          }}
        >
          <input className="input-he" value={name} maxLength={20} onChange={(e) => setName(e.target.value)} aria-label="שם או כינוי" autoComplete="off" />
          <p className="mt-1 text-xs text-muted">רק שם פרטי או כינוי. בלי שם משפחה.</p>
          <button type="submit" className="btn btn-primary mt-3 w-full" disabled={!name.trim()}>
            שמירה
          </button>
        </form>
      </Sheet>
    </>
  );
}

export function AchievementsScreen() {
  const { progress, t } = useApp();
  const lv = level(progress.xp);
  return (
    <>
      <TopBar title="ההישגים שלי" />
      <Page>
        <div className="card mt-2 flex items-center gap-4 p-4">
          <Medal className="h-16 w-16" tone="gold" />
          <div className="flex-1">
            <p className="font-bold">
              שלב {lv.level} · {progress.xp} נקודות ניסיון · {progress.stars} כוכבים
            </p>
            <p className="text-sm text-muted">נקודות מקבלים על כל ניסיון – גם כשטועים. הן אף פעם לא יורדות.</p>
          </div>
        </div>
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {ACHIEVEMENTS.map((a) => {
            const at = progress.achievements[a.id];
            return (
              <li key={a.id} className={`card flex flex-col items-center gap-2 p-4 text-center ${at ? '' : 'opacity-60'}`}>
                <Medal className="h-14 w-14" tone={at ? 'gold' : 'silver'} />
                <b className="leading-tight">{t(a.title)}</b>
                <span className="text-xs leading-snug text-muted">{t(a.description)}</span>
                <span className={`chip ${at ? 'bg-ok-soft text-ok' : 'bg-[#EEEDF4] text-muted'}`}>{at ? new Date(at).toLocaleDateString('he-IL') : 'עוד לא'}</span>
              </li>
            );
          })}
        </ul>
      </Page>
    </>
  );
}
