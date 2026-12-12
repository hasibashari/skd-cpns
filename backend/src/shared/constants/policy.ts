export type SubjectCode = 'TWK' | 'TIU' | 'TKP';
export type PackageMode = 'SIMULATION' | 'PRACTICE';
export type OptionKey = 'A' | 'B' | 'C' | 'D' | 'E';

export interface PolicyConfig {
  version: string;
  label: string;
  formation: 'Jalur Umum';
  sourceNote: string;
  verifiedAt: string | null;
  simulation: {
    totalQuestions: number;
    durationSeconds: number;
    distribution: Record<SubjectCode, number>;
    passingGrade: Record<SubjectCode, number>;
    maxScore: Record<SubjectCode, number>;
  };
  scoring: {
    twkCorrect: number;
    twkWrong: number;
    tiuCorrect: number;
    tiuWrong: number;
    tkpMin: number;
    tkpMax: number;
    unanswered: number;
  };
}

export const SKD_2026_POLICY: PolicyConfig = {
  version: 'SKD-2026',
  label: 'Standar Penilaian SKD CPNS 2026 (Jalur Umum)',
  formation: 'Jalur Umum',
  sourceNote:
    'Mengacu pada standar CAT SKD Jalur Umum: 110 soal dalam 100 menit dengan ambang batas TWK ≥ 65, TIU ≥ 80, dan TKP ≥ 166.',
  verifiedAt: '2026-01-01',
  simulation: {
    totalQuestions: 110,
    durationSeconds: 100 * 60,
    distribution: {
      TWK: 30,
      TIU: 35,
      TKP: 45,
    },
    passingGrade: {
      TWK: 65,
      TIU: 80,
      TKP: 166,
    },
    maxScore: {
      TWK: 150,
      TIU: 175,
      TKP: 225,
    },
  },
  scoring: {
    twkCorrect: 5,
    twkWrong: 0,
    tiuCorrect: 5,
    tiuWrong: 0,
    tkpMin: 1,
    tkpMax: 5,
    unanswered: 0,
  },
};

export const SUBJECT_LABELS: Record<SubjectCode, string> = {
  TWK: 'Tes Wawasan Kebangsaan',
  TIU: 'Tes Intelegensi Umum',
  TKP: 'Tes Karakteristik Pribadi',
};
