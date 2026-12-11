import type { SubjectCode } from '../types/domain';

export const SUBJECT_LABELS: Record<SubjectCode, string> = {
  TWK: 'Tes Wawasan Kebangsaan',
  TIU: 'Tes Intelegensi Umum',
  TKP: 'Tes Karakteristik Pribadi',
};

export function subjectFullName(subject: SubjectCode): string {
  return SUBJECT_LABELS[subject];
}
