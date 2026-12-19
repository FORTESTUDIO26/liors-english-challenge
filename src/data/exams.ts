/**
 * Three full mock exams (A, B, C). Each uses different questions.
 * Point split (practice only – NOT the teacher's official split):
 *   Listening 20 (5×4) · Vocabulary 25 (10×2.5) · Pronouns 10 (5×2)
 *   To Be 15 (10×1.5) · Reading 20 (5×4) · Writing 10 (2×5)  = 100
 */
export type ExamSectionId = 'listening' | 'vocab' | 'pronouns' | 'tobe' | 'reading' | 'writing';

export interface ExamSpec {
  id: 'A' | 'B' | 'C';
  title: string;
  listening: string;
  vocab: [string, 'en-he' | 'he-en' | 'cloze'][];
  pronouns: string[];
  tobe: string[];
  reading: string;
  writing: string[];
}

export const SECTION_INFO: Record<ExamSectionId, { title: string; titleEn: string; count: number; points: number }> = {
  listening: { title: 'הבנת הנשמע', titleEn: 'Listening', count: 5, points: 4 },
  vocab: { title: 'אוצר מילים', titleEn: 'Vocabulary', count: 10, points: 2.5 },
  pronouns: { title: 'כינויי גוף', titleEn: 'Pronouns', count: 5, points: 2 },
  tobe: { title: 'To Be – חיוב ושלילה', titleEn: 'To Be', count: 10, points: 1.5 },
  reading: { title: 'הבנת הנקרא', titleEn: 'Reading', count: 5, points: 4 },
  writing: { title: 'כתיבה', titleEn: 'Writing', count: 2, points: 5 },
};

export const SECTION_ORDER: ExamSectionId[] = ['listening', 'vocab', 'pronouns', 'tobe', 'reading', 'writing'];

export const EXAMS: ExamSpec[] = [
  {
    id: 'A',
    title: 'מבחן A',
    listening: 'lxa',
    vocab: [
      ['hobby', 'en-he'], ['subject', 'cloze'], ['far', 'cloze'], ['classroom', 'he-en'], ['every', 'he-en'],
      ['flat', 'cloze'], ['teach', 'en-he'], ['sweet', 'en-he'], ['july', 'he-en'], ['give', 'en-he'],
    ],
    pronouns: ['pr-rep-0', 'pr-rep-6', 'pr-fill-5', 'pr-text-0', 'pr-fix-0'],
    tobe: ['be-aff-0', 'be-aff-5', 'be-aff-6', 'be-affc-1', 'be-fix-0', 'be-negf-0', 'be-negt-0', 'be-negs-0', 'be-nego-0', 'be-he-0'],
    reading: 'rxa',
    writing: ['w02', 'w35'],
  },
  {
    id: 'B',
    title: 'מבחן B',
    listening: 'lxb',
    vocab: [
      ['goal', 'he-en'], ['song', 'en-he'], ['student', 'cloze'], ['trip', 'en-he'], ['wait', 'he-en'],
      ['bathroom', 'en-he'], ['her', 'cloze'], ['soon', 'he-en'], ['flour', 'en-he'], ['then', 'cloze'],
    ],
    pronouns: ['pr-rep-3', 'pr-rep-4', 'pr-rep-13', 'pr-fill-3', 'pr-fix-2'],
    tobe: ['be-aff-2', 'be-aff-4', 'be-aff-11', 'be-affo-0', 'be-fix-1', 'be-negf-2', 'be-negt-3', 'be-negs-1', 'be-n2a-0', 'be-he-1'],
    reading: 'rxb',
    writing: ['w21', 'w33'],
  },
  {
    id: 'C',
    title: 'מבחן C',
    listening: 'lxc',
    vocab: [
      ['piano', 'en-he'], ['also', 'cloze'], ['kick', 'he-en'], ['about', 'en-he'], ['forty', 'he-en'],
      ['special', 'cloze'], ['building', 'en-he'], ['same', 'cloze'], ['candy', 'he-en'], ['ready', 'en-he'],
    ],
    pronouns: ['pr-rep-5', 'pr-rep-12', 'pr-fill-1', 'pr-text-3', 'pr-fix-4'],
    tobe: ['be-aff-1', 'be-aff-14', 'be-aff-18', 'be-affc-3', 'be-fix-5', 'be-negf-5', 'be-negt-8', 'be-negs-7', 'be-nego-1', 'be-he-2'],
    reading: 'rxc',
    writing: ['w30', 'w41'],
  },
];
