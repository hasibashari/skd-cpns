export type SubjectCode = 'TWK' | 'TIU' | 'TKP';
export type PackageMode = 'SIMULATION' | 'PRACTICE';
export type OptionKey = 'A' | 'B' | 'C' | 'D' | 'E';

export interface PolicyConfig {
  version: string;
  label: string;
  formation: string;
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

export interface SessionSummary {
  id: string;
  title: string;
  mode: PackageMode;
  subjectFilter: SubjectCode | null;
  topicFilter: string | null;
  status: 'IN_PROGRESS' | 'FINISHED';
  startedAt: string;
  expiresAt: string | null;
  finishedAt: string | null;
  scoreTwk: number;
  scoreTiu: number;
  scoreTkp: number;
  totalScore: number;
  isPassed: boolean | null;
  policyVersion: string;
  totalQuestions: number;
  answeredCount: number;
  questionDistribution: Record<SubjectCode, number>;
  passingGrade: Record<SubjectCode, number> | null;
}
