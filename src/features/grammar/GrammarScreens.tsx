import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Circle, Square, Triangle, X } from 'lucide-react';
import { AFFIRMATIVE_TABLE, BE_GROUPS, CONTRACTIONS, ENRICHMENT_QA, NEGATIVE_TABLE } from '../../data/grammar';
import { useApp } from '../../hooks/useApp';
import { En, Page, SectionTitle, SpeakButton, StatusBadge, TopBar } from '../../components/ui';
import { status } from '../../services/learningEngine';
import { TOBE_UNITS } from '../../services/readiness';
import { MixedText } from '../runner/Feedback';
import { markTaskDone } from '../../services/dailyPlan';
import { useEffect } from 'react';
import { LessonEntry } from '../lessons/LessonPlayer';

const STAGES = ['מה זה To Be?', 'am · is · are', 'משפטי חיוב', 'משפטי שלילה', 'קיצורים', 'סיכום ותרגול'];

const VERB_STYLE = {
  am: { cls: 'bg-am-soft text-am border-am', Icon: Circle, shape: 'עיגול' },
  is: { cls: 'bg-is-soft text-is border-is', Icon: Triangle, shape: 'משולש' },
  are: { cls: 'bg-are-soft text-are border-are', Icon: Square, shape: 'ריבוע' },
} as const;

function verbOf(sentence: string): 'am' | 'is' | 'are' {
  return / am\b/.test(sentence) ? 'am' : / is\b/.test(sentence) ? 'is' : 'are';
}

/** colour-codes the verb (and the word "not") in a sentence */
function Colored({ s, animateNot = false }: { s: string; animateNot?: boolean }) {
  const parts = s.split(/\b(am|is|are|not)\b/);
  return (
    <span dir="ltr" lang="en" className="font-en">
      {parts.map((p, i) => {
        if (p === 'am' || p === 'is' || p === 'are') {
          const st = VERB_STYLE[p];
          return (
            <span key={i} className={`rounded-md px-1 font-extrabold ${st.cls.split(' ').slice(0, 2).join(' ')}`}>
              {p}
            </span>
          );
        }
        if (p === 'not')
          return (
            <span key={i} className={`rounded-md bg-bad-soft px-1 font-extrabold text-bad ${animateNot ? 'anim-not inline-block' : ''}`}>
              not
            </span>
          );
        return <span key={i}>{p}</span>;
      })}
    </span>
  );
}

export function GrammarLesson() {
  const [params, setParams] = useSearchParams();
  const stage = Math.min(STAGES.length - 1, Math.max(0, Number(params.get('stage') ?? 0) || 0));
  const { t, progress, mutate } = useApp();
  const go = (s: number) => {
    const next = new URLSearchParams(params);
    next.set('stage', String(s));
    setParams(next, { replace: true });
    window.scrollTo(0, 0);
  };
  const task = params.get('task');
  useEffect(() => {
    if (task && stage === STAGES.length - 1) mutate((p) => markTaskDone(p, task));
  }, [task, stage, mutate]);

  return (
    <>
      <TopBar title="To Be – am · is · are" />
      <Page>
        {stage === 0 && <LessonEntry topic="/grammar" />}
        <ol className="mt-2 flex gap-1" aria-label="שלבי השיעור">
          {STAGES.map((s, i) => (
            <li key={s} className="flex-1">
              <button
                type="button"
                onClick={() => go(i)}
                className={`h-2 w-full rounded-full ${i <= stage ? 'bg-primary' : 'bg-[#e4e1f0]'}`}
                aria-label={`שלב ${i + 1}: ${s}`}
                aria-current={i === stage ? 'step' : undefined}
              />
            </li>
          ))}
        </ol>
        <p className="mt-2 text-sm text-muted">
          שלב {stage + 1} מתוך {STAGES.length}
        </p>
        <h1 className="text-2xl font-extrabold">
          <MixedText text={STAGES[stage]} />
        </h1>

        {stage === 0 && (
          <div className="mt-4 flex flex-col gap-3">
            <div className="card p-4 leading-relaxed">
              <p>
                הפועל <En className="font-bold">to be</En> אומר "להיות". בעברית אנחנו אומרים "אני שמחה" – בלי פועל. באנגלית <b>חייבים</b> פועל באמצע:
              </p>
              <p className="mt-3 text-center text-2xl">
                <Colored s="I am happy." />
              </p>
              <p className="mt-3">למשפט יש שלושה חלקים:</p>
              <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                <span className="rounded-xl bg-soft p-2 font-bold">מי?</span>
                <span className="rounded-xl bg-[#f2f0fa] p-2 font-bold">
                  <En>am / is / are</En>
                </span>
                <span className="rounded-xl bg-mint p-2 font-bold">תיאור</span>
              </div>
            </div>
            <div className="card grid gap-2 p-4">
              <p className="flex items-center gap-2">
                <X className="h-5 w-5 shrink-0 text-bad" aria-label="לא נכון" />
                <En className="text-lg line-through decoration-bad/60">She happy.</En>
                <span className="text-sm text-muted">חסר הפועל</span>
              </p>
              <p className="flex items-center gap-2">
                <Check className="h-5 w-5 shrink-0 text-ok" aria-label="נכון" />
                <span className="text-lg">
                  <Colored s="She is happy." />
                </span>
              </p>
            </div>
          </div>
        )}

        {stage === 1 && (
          <div className="mt-4 flex flex-col gap-3">
            <p>{t('כל כינוי גוף "{הולך|הולכת|הולכים}" עם פועל אחד. {זכור|זכרי|זכרו} את הצבע והצורה:')}</p>
            {BE_GROUPS.map((g) => {
              const st = VERB_STYLE[g.verb];
              return (
                <div key={g.verb} className={`card flex items-center gap-4 border-s-8 p-4 ${st.cls.split(' ')[2]}`}>
                  <span className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl ${st.cls.split(' ').slice(0, 2).join(' ')}`}>
                    <st.Icon className="h-7 w-7" aria-label={st.shape} />
                  </span>
                  <div className="flex-1">
                    <En className="block text-lg font-bold">{g.pronouns.join(' · ')}</En>
                    <En className={`text-3xl font-extrabold ${st.cls.split(' ')[1]}`}>{g.verb}</En>
                  </div>
                  <StatusBadge status={status(progress.items[`tobe:aff:${g.verb}`])} />
                </div>
              );
            })}
            <p className="rounded-2xl bg-soft p-3 text-sm">
              <MixedText text="טיפ: I תמיד עם am. אחד (He, She, It) → is. You, We, They → are." />
            </p>
          </div>
        )}

        {stage === 2 && (
          <div className="mt-4 flex flex-col gap-3">
            <p>משפט חיוב אומר מה כן נכון:</p>
            <SentenceTable rows={AFFIRMATIVE_TABLE} />
          </div>
        )}

        {stage === 3 && (
          <div className="mt-4 flex flex-col gap-3">
            <p>
              משפט שלילה אומר מה <b>לא</b> נכון. מוסיפים <En className="font-bold text-bad">not</En> מיד אחרי <En>am / is / are</En>:
            </p>
            <div className="card p-4 text-center text-2xl">
              <Colored s="She is not tired." animateNot />
            </div>
            <SentenceTable rows={NEGATIVE_TABLE} animateNot />
            <p className="rounded-2xl bg-warn-soft p-3 text-warn">
              <MixedText text="שימו לב: not בא אחרי הפועל – She is not happy, ולא She not is happy." />
            </p>
          </div>
        )}

        {stage === 4 && (
          <div className="mt-4 flex flex-col gap-3">
            <p>בדיבור מקצרים. הגרש (') מחליף את האות שנעלמה.</p>
            <ul className="card divide-y divide-[#efedf6]">
              {CONTRACTIONS.map(([short, long]) => (
                <li key={short} className="flex min-h-14 items-center gap-3 px-4" dir="ltr">
                  <span className="font-en w-24 text-xl font-extrabold text-primary">{short}</span>
                  <span aria-hidden>=</span>
                  <span className="font-en flex-1 text-lg">{long}</span>
                  <SpeakButton text={short} size="sm" label={`השמעת ${short}`} />
                </li>
              ))}
            </ul>
            <p className="rounded-2xl bg-bad-soft p-3 text-bad">
              <MixedText text="אין amn't! אומרים I'm not." />
            </p>
            <StatusBadge status={status(progress.items['tobe:contr'])} />
          </div>
        )}

        {stage === 5 && (
          <div className="mt-4 flex flex-col gap-3">
            <div className="card p-4">
              <p className="font-bold">לסיכום:</p>
              <ul className="mt-2 list-inside list-disc space-y-1 leading-relaxed">
                <li>
                  <MixedText text="I → am · He / She / It → is · You / We / They → are" />
                </li>
                <li>
                  <MixedText text="שלילה: מוסיפים not אחרי הפועל." />
                </li>
                <li>
                  <MixedText text="אות גדולה בהתחלה, נקודה בסוף." />
                </li>
              </ul>
            </div>
            <div className="grid gap-3">
              <Link to="/run/tobe?focus=aff" className="btn btn-soft w-full">
                תרגול משפטי חיוב
              </Link>
              <Link to="/run/tobe?focus=neg" className="btn btn-soft w-full">
                תרגול משפטי שלילה
              </Link>
              <Link to="/run/tobe" className="btn btn-primary w-full">
                תרגול משולב
              </Link>
            </div>
            <div className="card p-3">
              <p className="text-sm font-semibold">ההתקדמות שלך בנושא</p>
              <ul className="mt-2 grid grid-cols-2 gap-2 text-sm">
                {TOBE_UNITS.map((u) => (
                  <li key={u} className="flex items-center justify-between gap-1">
                    <En>{u.replace('tobe:', '').replace('aff:', '+ ').replace('neg:', '− ').replace('contr', "I'm / isn't")}</En>
                    <StatusBadge status={status(progress.items[u])} />
                  </li>
                ))}
              </ul>
            </div>
            <Link to="/enrichment" className="text-center text-sm font-semibold text-primary underline">
              העשרה (לא למבחן): שאלות ותשובות קצרות
            </Link>
          </div>
        )}

        <div className="mt-6 flex gap-3">
          {stage > 0 && (
            <button type="button" className="btn btn-ghost flex-1" onClick={() => go(stage - 1)}>
              <ArrowRight className="h-5 w-5" aria-hidden /> הקודם
            </button>
          )}
          {stage < STAGES.length - 1 && (
            <button type="button" className="btn btn-primary flex-1" onClick={() => go(stage + 1)}>
              הבא <ArrowLeft className="h-5 w-5" aria-hidden />
            </button>
          )}
        </div>
      </Page>
    </>
  );
}

function SentenceTable({ rows, animateNot }: { rows: string[]; animateNot?: boolean }) {
  return (
    <ul className="card divide-y divide-[#efedf6]">
      {rows.map((s) => {
        const v = verbOf(s);
        const st = VERB_STYLE[v];
        return (
          <li key={s} className="flex min-h-14 items-center gap-3 px-4" dir="ltr">
            <st.Icon className={`h-4 w-4 shrink-0 ${st.cls.split(' ')[1]}`} aria-hidden />
            <span className="flex-1 text-xl">
              <Colored s={s} animateNot={animateNot} />
            </span>
            <SpeakButton text={s} size="sm" label="השמעת המשפט" />
          </li>
        );
      })}
    </ul>
  );
}

export function EnrichmentScreen() {
  return (
    <>
      <TopBar title="העשרה – לא למבחן" />
      <Page>
        <p className="mt-2 rounded-2xl bg-soft p-3 text-sm">
          החומר כאן הוא להעשרה בלבד. הוא לא נכלל במבחן ולא משפיע על מדד המוכנות.
        </p>
        <SectionTitle>שאלות ותשובות קצרות עם To Be</SectionTitle>
        <ul className="grid gap-3">
          {ENRICHMENT_QA.map((x) => (
            <li key={x.q} className="card flex items-center gap-3 p-4">
              <div className="flex-1">
                <En className="block text-lg font-bold">{x.q}</En>
                <En className="block text-lg text-accent">{x.a}</En>
                <p className="text-sm text-muted">{x.he}</p>
              </div>
              <SpeakButton text={`${x.q} ${x.a}`} size="sm" />
            </li>
          ))}
        </ul>
        <SectionTitle>עוד להעשרה</SectionTitle>
        <Link to="/phonics" className="card flex min-h-14 items-center p-4 font-bold">
          סודות הקריאה: AY · AI · EA · EE
        </Link>
      </Page>
    </>
  );
}
