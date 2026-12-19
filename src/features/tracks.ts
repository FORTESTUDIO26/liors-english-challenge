import type { MasteryStatus, UserProgress } from '../types';
import { DOMAINS, domainReport, type DomainId } from '../services/readiness';
import { troubleItems } from '../services/learningEngine';
import { EXAMS } from '../data/exams';

export interface Track {
  id: string;
  title: string;
  desc: string;
  route: string;
  art: string;
  domain?: DomainId;
}

export const TRACKS: Track[] = [
  { id: 'vocab', title: 'אוצר המילים שלי', desc: '47 מילים · 4 עמודים', route: '/vocab', art: 'track-vocab', domain: 'vocab' },
  { id: 'listening', title: '{מקשיב ומבין|מקשיבה ומבינה|מקשיבים ומבינים}', desc: 'הבנת הנשמע · 8 קטעים', route: '/listening', art: 'track-listening', domain: 'listening' },
  { id: 'pronouns', title: 'מי זה מי? – כינויי גוף', desc: 'I · You · He · She · It · We · They', route: '/pronouns', art: 'track-pronouns', domain: 'pronouns' },
  { id: 'grammar', title: '{אלוף|אלופת|אלופי} הדקדוק – To Be', desc: 'am · is · are · not', route: '/grammar', art: 'track-grammar', domain: 'tobe' },
  { id: 'reading', title: '{קורא ומבין|קוראת ומבינה|קוראים ומבינים}', desc: 'הבנת הנקרא · 10 קטעים', route: '/reading', art: 'track-reading', domain: 'reading' },
  { id: 'writing', title: '{כותב|כותבת|כותבים} באנגלית', desc: 'מי? + am/is/are + תיאור', route: '/writing', art: 'track-writing', domain: 'writing' },
  { id: 'mistakes', title: 'הטעויות שלי', desc: 'חיזוק מה שעוד קשה', route: '/mistakes', art: 'track-mistakes' },
  { id: 'exam', title: 'מבחן לדוגמה', desc: '3 מבחנים מלאים + מבחן קצר', route: '/exam', art: 'track-exam' },
];

export interface TrackStats {
  progress: number;
  done: number;
  label: string;
  status: MasteryStatus;
}

export function trackStats(p: UserProgress, track: Track): TrackStats {
  if (track.domain) {
    const def = DOMAINS.find((d) => d.id === track.domain)!;
    const r = domainReport(p, def);
    const weak = def.units.some((u) => {
      const it = p.items[u];
      return it && it.attempts > 0 && !it.lastCorrect;
    });
    const status: MasteryStatus = r.attempts === 0 ? 'new' : r.score >= 0.85 ? 'mastered' : weak ? 'weak' : 'learning';
    const unit = track.domain === 'listening' || track.domain === 'reading' ? 'קטעים' : track.domain === 'vocab' ? 'מילים' : 'נושאים';
    return {
      progress: r.score,
      done: r.attempts,
      label: `${r.practised}/${def.units.length} ${unit} תורגלו · ${r.mastered} בשליטה`,
      status,
    };
  }
  if (track.id === 'mistakes') {
    const n = troubleItems(p).length;
    return { progress: 0, done: n, label: n ? `${n} פריטים לחיזוק` : 'אין כרגע טעויות פתוחות', status: n ? 'weak' : 'new' };
  }
  const best = p.examHistory.reduce((m, e) => Math.max(m, e.score), 0);
  const doneIds = new Set(p.examHistory.map((e) => e.examId));
  const full = EXAMS.filter((e) => doneIds.has(e.id)).length;
  return {
    progress: full / EXAMS.length,
    done: p.examHistory.length,
    label: p.examHistory.length ? `${full}/3 מבחנים מלאים · ציון גבוה ${best}` : 'עוד לא {נבחנת|נבחנת|נבחנתם}',
    status: p.examHistory.length ? (best >= 85 ? 'mastered' : 'learning') : 'new',
  };
}
