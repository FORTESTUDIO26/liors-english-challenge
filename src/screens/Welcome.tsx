import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, Plus, UserRound } from 'lucide-react';
import type { Gender, ThemeId } from '../types';
import { useApp } from '../hooks/useApp';
import { Mascot } from '../components/illustrations/Mascot';
import { g } from '../utils/text';

export const THEMES: { id: ThemeId; name: string; nameHe: string; desc: string; colors: string[] }[] = [
  { id: 'gym', name: 'Rhythmic Gymnastics', nameHe: 'התעמלות אומנותית', desc: 'סרטים, חישוקים ומדליות · לילך, ורוד וסגול', colors: ['#49358B', '#7957D5', '#FFDDEB', '#CFF4E7'] },
  { id: 'space', name: 'Space Adventure', nameHe: 'הרפתקה בחלל', desc: 'כוכבים וכוכבי לכת · כחול וסגול', colors: ['#1F2A6B', '#4F5FD8', '#E3E8FF', '#FFD166'] },
  { id: 'sports', name: 'Sports Challenge', nameHe: 'אתגר ספורט', desc: 'כדורגל ושערים · ירוק וכחול', colors: ['#0E5A47', '#13805F', '#1F7FD1', '#FFC94D'] },
];

function Splash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 1900);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <button type="button" onClick={onDone} className="hero fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 text-center" aria-label="דילוג על הפתיחה">
      <svg viewBox="0 0 300 120" className="w-72" aria-hidden>
        <path
          d="M10 90 C 60 10, 110 120, 160 50 S 250 20, 290 70"
          stroke="#FF8FC0"
          strokeWidth="8"
          fill="none"
          strokeLinecap="round"
          strokeDasharray="600"
          style={{ animation: 'splash-ribbon 1.4s ease-out both' }}
        />
      </svg>
      <Mascot className="anim-pop h-28 w-28" mood="cheer" />
      <div className="anim-rise">
        <p className="font-display text-3xl font-extrabold tracking-tight" dir="ltr" lang="en">
          Lior&apos;s English Challenge
        </p>
        <p className="mt-2 text-white/85">Unit 1 · All About Me</p>
      </div>
    </button>
  );
}

export function Welcome() {
  const { index, ui, setUi, createProfile, switchProfile } = useApp();
  const nav = useNavigate();
  const [splash, setSplash] = useState(!ui.splashSeen);
  const [mode, setMode] = useState<'choose' | 'new'>(index.profiles.length ? 'choose' : 'new');
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [gender, setGender] = useState<Gender | null>(null);
  const [theme, setTheme] = useState<ThemeId>('gym');

  if (splash)
    return (
      <Splash
        onDone={() => {
          setSplash(false);
          setUi({ splashSeen: true });
        }}
      />
    );

  if (mode === 'choose') {
    return (
      <main className="safe-top mx-auto flex min-h-dvh max-w-lg flex-col px-5 pb-10">
        <div className="mt-10 flex flex-col items-center text-center">
          <Mascot className="h-24 w-24" float />
          <h1 className="mt-4 text-2xl font-extrabold">מי מתאמן היום?</h1>
          <p className="mt-1 text-muted">כל פרופיל שומר את ההתקדמות שלו במכשיר הזה.</p>
        </div>
        <ul className="mt-8 flex flex-col gap-3">
          {index.profiles.map((p) => (
            <li key={p.id}>
              <button
                type="button"
                className="card flex w-full items-center gap-4 p-4 text-start transition active:scale-[.99]"
                onClick={() => {
                  switchProfile(p.id);
                  nav('/', { replace: true });
                }}
              >
                <span className="grid h-12 w-12 place-items-center rounded-full bg-soft text-xl font-bold text-primary">{p.name.slice(0, 1)}</span>
                <span className="flex-1 text-lg font-bold">{p.name}</span>
                <ArrowLeft className="h-5 w-5 text-muted" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="btn btn-soft mt-4" onClick={() => setMode('new')}>
          <Plus className="h-5 w-5" aria-hidden /> פרופיל חדש
        </button>
      </main>
    );
  }

  const neutral = gender ?? 'n';
  const finish = () => {
    createProfile(name || 'ליאור', gender ?? 'n', theme);
    nav('/', { replace: true });
  };

  return (
    <main className="safe-top mx-auto flex min-h-dvh max-w-lg flex-col px-5 pb-10">
      <div className="mt-6 flex items-center gap-2" aria-label={`שלב ${step + 1} מתוך 3`}>
        {[0, 1, 2].map((i) => (
          <span key={i} className={`h-2 flex-1 rounded-full ${i <= step ? 'bg-accent' : 'bg-soft'}`} />
        ))}
      </div>

      <div className="mt-8 flex flex-col items-center text-center">
        <Mascot className="h-24 w-24" mood={step === 2 ? 'cheer' : 'happy'} theme={step === 2 ? theme : 'gym'} float />
        {step === 0 && (
          <>
            <h1 className="mt-4 text-2xl font-extrabold leading-snug">
              ברוכים הבאים ל-
              <bdi dir="ltr" lang="en" className="font-display">
                Lior&apos;s English Challenge
              </bdi>
            </h1>
            <p className="mt-2 text-muted">אני נובה, ואלווה אותך בהכנה למבחן באנגלית.</p>
          </>
        )}
      </div>

      {step === 0 && (
        <form
          className="mt-8 flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) setStep(1);
          }}
        >
          <label htmlFor="name" className="text-lg font-bold">
            איך קוראים לך?
          </label>
          <input
            id="name"
            className="input-he"
            value={name}
            maxLength={20}
            autoComplete="off"
            placeholder="שם פרטי או כינוי"
            onChange={(e) => setName(e.target.value.replace(/[<>]/g, ''))}
          />
          <p className="text-sm text-muted">רק שם פרטי או כינוי. לא צריך מייל, טלפון או סיסמה.</p>
          <button type="submit" className="btn btn-primary" disabled={!name.trim()}>
            המשך
          </button>
          <button
            type="button"
            className="btn btn-soft"
            onClick={() => {
              setName('ליאור');
              setGender('f');
              setStep(2);
            }}
          >
            <UserRound className="h-5 w-5" aria-hidden /> כניסה מהירה בשם ליאור
          </button>
          {index.profiles.length > 0 && (
            <button type="button" className="btn btn-ghost" onClick={() => setMode('choose')}>
              חזרה לבחירת פרופיל
            </button>
          )}
        </form>
      )}

      {step === 1 && (
        <section className="mt-6 flex flex-col gap-3" aria-labelledby="g-title">
          <h1 id="g-title" className="text-center text-2xl font-extrabold">
            {name}, איך לנסח את ההסברים?
          </h1>
          <p className="text-center text-muted">כל ההסברים והמשובים יתאימו לבחירה.</p>
          {(
            [
              ['f', 'לשון נקבה', 'בחרי את התשובה'],
              ['m', 'לשון זכר', 'בחר את התשובה'],
              ['n', 'ניסוח ניטרלי', 'בחרו את התשובה'],
            ] as [Gender, string, string][]
          ).map(([id, label, ex]) => (
            <button
              key={id}
              type="button"
              aria-pressed={gender === id}
              onClick={() => setGender(id)}
              className={`option !min-h-16 ${gender === id ? '' : ''}`}
              data-state={gender === id ? 'selected' : undefined}
            >
              <span className="flex-1">
                <span className="block text-lg">{label}</span>
                <span className="block text-sm font-normal text-muted">לדוגמה: "{ex}"</span>
              </span>
              {gender === id && <Check className="h-6 w-6 text-accent" aria-hidden />}
            </button>
          ))}
          <div className="mt-4 flex gap-3">
            <button type="button" className="btn btn-ghost flex-1" onClick={() => setStep(0)}>
              חזרה
            </button>
            <button type="button" className="btn btn-primary flex-[2]" disabled={!gender} onClick={() => setStep(2)}>
              המשך
            </button>
          </div>
        </section>
      )}

      {step === 2 && (
        <section className="mt-6 flex flex-col gap-3" aria-labelledby="t-title">
          <h1 id="t-title" className="text-center text-2xl font-extrabold">
            {g('{בחר|בחרי|בחרו} ערכת עיצוב', neutral)}
          </h1>
          <p className="text-center text-muted">אפשר להחליף בכל רגע בפרופיל.</p>
          {THEMES.map((th) => (
            <button
              key={th.id}
              type="button"
              aria-pressed={theme === th.id}
              data-state={theme === th.id ? 'selected' : undefined}
              onClick={() => setTheme(th.id)}
              className="option !min-h-20"
            >
              <span className="flex shrink-0 -space-x-2 space-x-reverse">
                {th.colors.map((c) => (
                  <span key={c} className="h-7 w-7 rounded-full border-2 border-white" style={{ background: c }} />
                ))}
              </span>
              <span className="flex-1">
                <span className="block text-base">{th.nameHe}</span>
                <span className="block text-sm font-normal text-muted">{th.desc}</span>
              </span>
              {theme === th.id && <Check className="h-6 w-6 text-accent" aria-hidden />}
            </button>
          ))}
          <div className="mt-4 flex gap-3">
            <button type="button" className="btn btn-ghost flex-1" onClick={() => setStep(1)}>
              חזרה
            </button>
            <button type="button" className="btn btn-primary flex-[2]" onClick={finish}>
              {g('{מוכן|מוכנה|מוכנים}? יוצאים לדרך!', neutral)}
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
