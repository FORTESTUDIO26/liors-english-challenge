import type { UserProgress } from '../types';
import { VOCABULARY } from '../data/vocabulary';
import { LISTENING_PRACTICE } from '../data/listening';
import { READING_PRACTICE } from '../data/reading';
import { WRITING_UNITS } from '../data/writing';
import { itemScore, isMastered } from './learningEngine';

/**
 * Readiness = weighted mastery of the REQUIRED skills only.
 * Every domain has a fixed denominator, so material that was not practised
 * counts as 0 – a few correct answers can never show "100% ready".
 * Enrichment, spelling and phonics are not part of the index.
 */

export type DomainId = 'vocab' | 'listening' | 'reading' | 'pronouns' | 'tobe' | 'writing';

export interface DomainDef {
  id: DomainId;
  title: string;
  weight: number;
  units: string[];
  /** how many units must be strong for 100% (passages: 6 of the texts) */
  denominator: number;
}

export const PRONOUN_UNITS = ['I', 'You', 'He', 'She', 'It', 'We', 'They'].map((p) => `pron:${p}`);
export const TOBE_UNITS = ['tobe:aff:am', 'tobe:aff:is', 'tobe:aff:are', 'tobe:neg:am', 'tobe:neg:is', 'tobe:neg:are', 'tobe:contr'];

export const DOMAINS: DomainDef[] = [
  { id: 'vocab', title: 'אוצר מילים', weight: 0.25, units: VOCABULARY.map((w) => `vocab:${w.id}`), denominator: VOCABULARY.length },
  { id: 'listening', title: 'הבנת הנשמע', weight: 0.2, units: LISTENING_PRACTICE.map((p) => `listen:${p.id}`), denominator: 6 },
  { id: 'reading', title: 'הבנת הנקרא', weight: 0.2, units: READING_PRACTICE.map((p) => `read:${p.id}`), denominator: 6 },
  { id: 'pronouns', title: 'כינויי גוף', weight: 0.1, units: PRONOUN_UNITS, denominator: PRONOUN_UNITS.length },
  { id: 'tobe', title: 'To Be', weight: 0.15, units: TOBE_UNITS, denominator: TOBE_UNITS.length },
  { id: 'writing', title: 'כתיבה', weight: 0.1, units: WRITING_UNITS, denominator: WRITING_UNITS.length },
];

export interface DomainReport {
  id: DomainId;
  title: string;
  weight: number;
  /** 0..1 mastery-based score */
  score: number;
  /** 0..1 share of units practised at least once */
  coverage: number;
  /** 0..1 independent accuracy on answered items (null = no data) */
  accuracy: number | null;
  mastered: number;
  practised: number;
  total: number;
  attempts: number;
}

export interface ReadinessReport {
  enoughData: boolean;
  /** 0..100 estimated readiness (only meaningful when enoughData) */
  readiness: number;
  /** 0..100 success rate on answered questions */
  accuracy: number | null;
  /** 0..100 coverage of required material */
  coverage: number;
  domains: DomainReport[];
  answered: number;
}

export const MIN_ANSWERS_FOR_ESTIMATE = 25;
export const MIN_DOMAINS_FOR_ESTIMATE = 3;

export function domainReport(p: UserProgress, d: DomainDef): DomainReport {
  const scores = d.units.map((u) => itemScore(p.items[u])).sort((a, b) => b - a);
  const top = scores.slice(0, d.denominator);
  const score = top.reduce((s, x) => s + x, 0) / d.denominator;
  const practised = d.units.filter((u) => (p.items[u]?.attempts ?? 0) > 0).length;
  let succ = 0;
  let att = 0;
  for (const u of d.units) {
    const it = p.items[u];
    if (!it) continue;
    att += it.attempts;
    succ += it.independentSuccesses;
  }
  return {
    id: d.id,
    title: d.title,
    weight: d.weight,
    score,
    coverage: Math.min(1, practised / d.denominator),
    accuracy: att ? succ / att : null,
    mastered: d.units.filter((u) => {
      const it = p.items[u];
      return it ? isMastered(it) : false;
    }).length,
    practised,
    total: d.units.length,
    attempts: att,
  };
}

export function readiness(p: UserProgress): ReadinessReport {
  const domains = DOMAINS.map((d) => domainReport(p, d));
  const answered = domains.reduce((s, d) => s + d.attempts, 0);
  const touched = domains.filter((d) => d.attempts > 0).length;
  const readinessValue = domains.reduce((s, d) => s + d.weight * d.score, 0);
  const coverage = domains.reduce((s, d) => s + d.weight * d.coverage, 0);
  const succ = domains.reduce((s, d) => s + (d.accuracy ?? 0) * d.attempts, 0);
  return {
    enoughData: answered >= MIN_ANSWERS_FOR_ESTIMATE && touched >= MIN_DOMAINS_FOR_ESTIMATE,
    readiness: Math.round(readinessValue * 100),
    accuracy: answered ? Math.round((succ / answered) * 100) : null,
    coverage: Math.round(coverage * 100),
    domains,
    answered,
  };
}

/** short, actionable advice (Hebrew, gender tokens) */
export function readinessAdvice(r: ReadinessReport): string[] {
  const out: string[] = [];
  const sorted = [...r.domains].sort((a, b) => a.score * a.weight - b.score * b.weight);
  for (const d of sorted.slice(0, 3)) {
    if (d.coverage < 0.5) out.push(`ב${d.title} עוד לא תרגלנו את רוב החומר – כדאי להתחיל שם.`);
    else if ((d.accuracy ?? 0) < 0.7) out.push(`ב${d.title} יש עוד טעויות – כדאי לחזור על הכלל ולתרגל שוב.`);
    else if (d.score < 0.8) out.push(`ב${d.title} הדרך טובה – עוד תרגול במפגש נוסף יבסס את הידע.`);
  }
  if (!out.length) out.push('המוכנות נראית טובה. מבחן לדוגמה יעזור לוודא שהכול זכור.');
  return out;
}
