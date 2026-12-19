import { useEffect, useState } from 'react';
import { Check, Volume2 } from 'lucide-react';
import { useApp } from '../hooks/useApp';
import { englishVoices, loadVoices, speak, ttsSupported } from '../services/audio';
import type { Settings } from '../types';

const RATES: { v: Settings['rate']; label: string }[] = [
  { v: 0.75, label: 'איטי' },
  { v: 0.9, label: 'רגיל ללמידה' },
  { v: 1, label: 'טבעי' },
];

/** Voice & speed settings with a test sentence. Used at first use and in settings. */
export function AudioCheck({ onDone }: { onDone?: () => void }) {
  const { profile, updateSettings, t } = useApp();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [played, setPlayed] = useState<boolean | null>(null);
  const supported = ttsSupported();

  useEffect(() => {
    let alive = true;
    loadVoices().then(() => {
      if (!alive) return;
      setVoices(englishVoices());
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  if (!supported) {
    return (
      <p className="rounded-2xl bg-warn-soft p-4 text-warn">
        הדפדפן הזה לא תומך בהקראה. אפשר להשתמש באפליקציה בלי שמע, ובמסלול ההאזנה מומלץ לפתוח את האפליקציה ב-Chrome או Safari.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {loading ? (
        <p className="text-muted">טוען קולות…</p>
      ) : voices.length === 0 ? (
        <p className="rounded-2xl bg-warn-soft p-4 text-warn">
          לא נמצא במכשיר קול באנגלית, ולכן ההקראה לא זמינה. אפשר להוסיף קול אנגלי בהגדרות המכשיר (שפה וקלט → הקראה), או להמשיך בלי שמע.
        </p>
      ) : (
        <>
          <label className="flex flex-col gap-1">
            <span className="font-bold">קול באנגלית</span>
            <select
              className="input-he"
              value={profile?.settings.voiceURI ?? voices[0]?.voiceURI}
              onChange={(e) => updateSettings({ voiceURI: e.target.value })}
            >
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </label>
          <fieldset>
            <legend className="mb-1 font-bold">מהירות הקראה</legend>
            <div className="grid grid-cols-3 gap-2">
              {RATES.map((r) => (
                <button
                  key={r.v}
                  type="button"
                  className="option !min-h-12 justify-center !text-base"
                  data-state={profile?.settings.rate === r.v ? 'selected' : undefined}
                  aria-pressed={profile?.settings.rate === r.v}
                  onClick={() => updateSettings({ rate: r.v })}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </fieldset>
          <button
            type="button"
            className="btn btn-primary"
            onClick={async () => {
              const ok = await speak('Hello! My name is Nova. Let’s learn English together!', { rate: profile?.settings.rate ?? 0.9 });
              setPlayed(ok);
            }}
          >
            <Volume2 className="h-5 w-5" aria-hidden /> השמעת משפט בדיקה
          </button>
          {played === false && <p className="text-sm text-bad">ההשמעה לא הצליחה. בדקו שהמכשיר לא על שקט ונסו שוב.</p>}
        </>
      )}
      {onDone && (
        <button type="button" className="btn btn-soft" onClick={onDone}>
          <Check className="h-5 w-5" aria-hidden /> {t('{שמעתי|שמעתי|שמענו} – אפשר להמשיך')}
        </button>
      )}
    </div>
  );
}
