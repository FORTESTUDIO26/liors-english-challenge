import { Link } from 'react-router-dom';
import { ChevronLeft, Dumbbell, Layers, Puzzle, Sparkles, Stethoscope, Timer } from 'lucide-react';
import type { ReactNode } from 'react';
import { useApp } from '../hooks/useApp';
import { En, Page, ProgressBar, SectionTitle, SpeakButton, StatusBadge, TopBar } from '../components/ui';
import { Illustration } from '../components/illustrations/Illustration';
import { Mascot } from '../components/illustrations/Mascot';
import { TRACKS, trackStats } from '../features/tracks';
import { troubleItems } from '../services/learningEngine';
import { TOPIC_TITLES, itemInfo, topicOf, type Topic } from '../features/labels';
import { MixedText } from '../features/runner/Feedback';
import { MINIMAL_PAIRS, PHONICS } from '../data/confusables';
import { status } from '../services/learningEngine';

function HubLink({ to, art, icon, title, desc, progress, children }: { to: string; art?: string; icon?: ReactNode; title: string; desc: string; progress?: number; children?: ReactNode }) {
  const { t } = useApp();
  return (
    <Link to={to} className="card flex min-h-20 items-center gap-3 p-3">
      {art ? (
        <Illustration name={art} className="h-14 w-14" />
      ) : (
        <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-soft text-primary [&>svg]:h-7 [&>svg]:w-7" aria-hidden>
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-bold">{t(title)}</span>
        <span className="block text-sm text-muted">
          <MixedText text={t(desc)} />
        </span>
        {progress != null && <ProgressBar value={progress} className="mt-2" label={`התקדמות: ${t(title)}`} />}
        {children}
      </span>
      <ChevronLeft className="h-5 w-5 shrink-0 text-muted" aria-hidden />
    </Link>
  );
}

export function LearnHub() {
  const { progress } = useApp();
  const learnTracks = TRACKS.filter((tr) => tr.domain);
  return (
    <>
      <TopBar title="למידה" back={false} />
      <Page>
        <p className="mt-2 text-muted">בכל נושא יש קודם הסבר ודוגמאות, ואחר כך תרגול.</p>
        <SectionTitle>נושאי המבחן</SectionTitle>
        <div className="grid gap-3">
          {learnTracks.map((tr) => {
            const s = trackStats(progress, tr);
            return <HubLink key={tr.id} to={tr.route} art={tr.art} title={tr.title} desc={tr.desc} progress={s.progress} />;
          })}
        </div>
        <SectionTitle>העשרה (לא למבחן)</SectionTitle>
        <div className="grid gap-3">
          <HubLink to="/phonics" icon={<Sparkles />} title="סודות הקריאה" desc="AY · AI · EA · EE · it/eat" />
          <HubLink to="/enrichment" icon={<Layers />} title="שאלות ותשובות קצרות" desc="Is she happy? Yes, she is." />
        </div>
      </Page>
    </>
  );
}

export function PracticeHub() {
  const { progress, t } = useApp();
  const trouble = troubleItems(progress).length;
  return (
    <>
      <TopBar title="תרגול" back={false} />
      <Page>
        <div className="grid gap-3 pt-2">
          <HubLink to="/run/daily" icon={<Dumbbell />} title="אימון מותאם אישית" desc="שילוב של מה שחלש, מה שחדש וחזרה" />
          <HubLink to="/run/diagnostic" icon={<Stethoscope />} title="אבחון קצר" desc="8 שאלות לבדוק מאיפה להתחיל" />
          <HubLink to="/mistakes" art="track-mistakes" title="הטעויות שלי" desc={trouble ? `${trouble} פריטים לחיזוק` : 'אין כרגע טעויות פתוחות'} />
          <HubLink to="/run/mistakes" icon={<Timer />} title="5 דקות לחיזוק" desc="סבב קצר רק על מה שעוד קשה" />
        </div>
        <SectionTitle>לפי נושא</SectionTitle>
        <div className="grid gap-3">
          <HubLink to="/run/vocab" art="track-vocab" title="אוצר מילים" desc="כל 47 המילים" />
          <HubLink to="/run/vocab?mode=match" icon={<Puzzle />} title="התאמת זוגות" desc="מילה ופירוש" />
          <HubLink to="/run/pronouns" art="track-pronouns" title="כינויי גוף" desc="I · You · He · She · It · We · They" />
          <HubLink to="/run/tobe" art="track-grammar" title="To Be" desc="am · is · are · not" />
          <HubLink to="/run/writing" art="track-writing" title="כתיבה" desc="משפטי תיאור" />
          <HubLink to="/listening" art="track-listening" title="הבנת הנשמע" desc="קטעי האזנה" />
          <HubLink to="/reading" art="track-reading" title="הבנת הנקרא" desc="קטעי קריאה" />
          <HubLink to="/vocab/confusables" icon={<Layers />} title="מילים שמתבלבלים ביניהן" desc="teach/study · her/their · flour/flower" />
        </div>
        <p className="mt-4 text-center text-xs text-muted">{t('אפשר לעצור בכל רגע – ההתקדמות נשמרת.')}</p>
      </Page>
    </>
  );
}

/* ------------------------------ my mistakes ------------------------------ */

const TOPIC_ORDER: Topic[] = ['vocab', 'pronouns', 'affirmative', 'negative', 'listening', 'reading', 'writing'];
const TOPIC_PREFIX: Record<Topic, string> = {
  vocab: 'vocab:',
  pronouns: 'pron:',
  affirmative: 'tobe:aff',
  negative: 'tobe:neg',
  listening: 'listen:',
  reading: 'read:',
  writing: 'write:',
  other: '',
};

export function MistakesScreen() {
  const { progress, t, profile } = useApp();
  const trouble = troubleItems(progress).filter((it) => topicOf(it.id) !== 'other');
  const byTopic = TOPIC_ORDER.map((tp) => ({ tp, items: trouble.filter((it) => topicOf(it.id) === tp || (tp === 'negative' && it.id === 'tobe:contr')) })).filter(
    (x) => x.items.length,
  );
  return (
    <>
      <TopBar title="הטעויות שלי" />
      <Page>
        <div className="card mt-2 flex items-center gap-4 p-4">
          <Illustration name="track-mistakes" className="h-16 w-16" />
          <p className="flex-1 leading-relaxed">{t('טעות היא חלק מהלמידה. כאן {תמצא|תמצאי|תמצאו} מה עוד מבלבל, את הכלל, ודוגמה – ואפשר לנסות שוב.')}</p>
        </div>
        {trouble.length > 0 ? (
          <>
            <Link to="/run/mistakes" className="btn btn-primary mt-4 w-full">
              <Timer className="h-5 w-5" aria-hidden /> 5 דקות לחיזוק
            </Link>
            {byTopic.map(({ tp, items }) => (
              <section key={tp}>
                <SectionTitle
                  action={
                    tp !== 'listening' && tp !== 'reading' ? (
                      <Link to={`/run/mistakes?topic=${encodeURIComponent(TOPIC_PREFIX[tp])}`} className="text-sm font-semibold text-primary">
                        תרגול הנושא
                      </Link>
                    ) : undefined
                  }
                >
                  {TOPIC_TITLES[tp]} ({items.length})
                </SectionTitle>
                <ul className="grid gap-3">
                  {items.slice(0, 12).map((it) => {
                    const info = itemInfo(it.id);
                    const isPassage = it.id.startsWith('listen:') || it.id.startsWith('read:');
                    const to = isPassage ? `/${it.id.startsWith('listen:') ? 'listening' : 'reading'}/${it.id.split(':')[1]}` : `/run/item?id=${encodeURIComponent(it.id)}`;
                    const confused = it.wrongAnswers.filter(Boolean).slice(-2);
                    return (
                      <li key={it.id} className="card p-4">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-bold">
                            <MixedText text={info.title} />
                          </p>
                          <StatusBadge status={status(it)} />
                        </div>
                        {confused.length > 0 && !isPassage && (
                          <p className="mt-1 text-sm text-muted">
                            מה בלבל: <En>{confused.join(' · ')}</En>
                          </p>
                        )}
                        {isPassage && it.lastScore != null && <p className="mt-1 text-sm text-muted">ציון אחרון: {Math.round(it.lastScore * 100)}%</p>}
                        <p className="mt-2 rounded-xl bg-soft/60 p-2 text-sm leading-relaxed">
                          <MixedText text={t(info.rule)} />
                        </p>
                        {info.example && (
                          <div className="mt-2 flex items-center gap-2">
                            <En className="flex-1 font-semibold">{info.example}</En>
                            <SpeakButton text={info.example} size="sm" label="השמעת הדוגמה" />
                          </div>
                        )}
                        <Link to={to} className="btn btn-soft mt-3 w-full !min-h-12">
                          לנסות שוב
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}
          </>
        ) : (
          <div className="mt-6 flex flex-col items-center gap-3 text-center">
            <Mascot theme={profile?.theme} mood="cheer" className="h-28 w-28" />
            <p className="text-lg font-bold">{t('אין כרגע טעויות פתוחות – {מעולה|מעולה|מעולה}!')}</p>
            <p className="text-muted">כשתהיה טעות בתרגול, היא תופיע כאן עם הסבר ותרגול חוזר.</p>
            <Link to="/run/daily" className="btn btn-primary w-full">
              לאימון מותאם אישית
            </Link>
          </div>
        )}
      </Page>
    </>
  );
}

/* ------------------------------ phonics (optional) ------------------------------ */

export function PhonicsScreen() {
  return (
    <>
      <TopBar title="סודות הקריאה" />
      <Page>
        <p className="mt-2 rounded-2xl bg-soft p-3 text-sm">תרגול רשות – לא נכלל במבחן ולא במדד המוכנות. עוזר לקרוא מילים חדשות.</p>
        <SectionTitle>צירופי אותיות</SectionTitle>
        <ul className="grid gap-3 sm:grid-cols-2">
          {PHONICS.map((ph) => (
            <li key={ph.pattern} className="card p-4">
              <div className="flex items-center gap-3">
                <En className="grid h-14 w-16 place-items-center rounded-2xl bg-primary text-2xl font-extrabold text-white">{ph.pattern}</En>
                <span className="text-sm text-muted">{ph.soundHe}</span>
              </div>
              <ul className="mt-3 flex flex-wrap gap-2" dir="ltr">
                {ph.words.map((w) => (
                  <li key={w} className="flex items-center gap-1 rounded-xl bg-soft/60 py-1 pe-1 ps-3">
                    <span className="font-en text-lg">
                      {w.split(ph.pattern).map((part, i, arr) => (
                        <span key={i}>
                          {part}
                          {i < arr.length - 1 && <b className="text-accent">{ph.pattern}</b>}
                        </span>
                      ))}
                    </span>
                    <SpeakButton text={w} size="sm" className="!h-10 !w-10" label={`השמעת ${w}`} />
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <SectionTitle>צליל קצר או ארוך?</SectionTitle>
        <ul className="grid gap-3">
          {MINIMAL_PAIRS.map(([a, b]) => (
            <li key={a} className="card flex items-center justify-around gap-2 p-3" dir="ltr">
              {[a, b].map((w) => (
                <span key={w} className="flex items-center gap-2">
                  <span className="font-en text-2xl font-bold">{w}</span>
                  <SpeakButton text={w} size="sm" label={`השמעת ${w}`} />
                </span>
              ))}
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted">
          <MixedText text="ב-it, ship, sit הצליל קצר. ב-eat, sheep, seat הצליל ארוך (ea / ee)." />
        </p>
      </Page>
    </>
  );
}
