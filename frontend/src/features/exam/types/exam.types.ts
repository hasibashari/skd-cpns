import type { OptionKey, PackageMode, SubjectCode } from '../../../shared/types/domain';

export interface ActiveOption {
  id: number;
  optionKey: OptionKey;
  content: string;
}

export interface ActiveQuestion {
  number: number;
  id: number;
  subject: SubjectCode;
  topic: string;
  content: string;
  assetPath: string | null;
  options: ActiveOption[];
}

export interface ActiveSession {
  id: string;
  title: string;
  mode: PackageMode;
  subjectFilter: SubjectCode | null;
  topicFilter: string | null;
  status: 'IN_PROGRESS' | 'FINISHED';
  startedAt: string;
  expiresAt: string | null;
  finishedAt: string | null;
  serverNow: string;
  remainingSeconds: number | null;
  policyVersion: string;
  questions: ActiveQuestion[];
  answers: Record<number, { selectedOptionId: number | null; optionKey: OptionKey | null }>;
}

export interface StartSessionInput {
  packageId?: number;
  packageSlug?: string;
  subject?: SubjectCode;
  topic?: string | null;
  topics?: string[] | null;
  limit?: number | null;
  shuffle?: boolean;
}

export interface StartSessionResponse {
  session: {
    id: string;
    title: string;
    mode: PackageMode;
    status: 'IN_PROGRESS';
    startedAt: string;
    expiresAt: string | null;
    questionCount: number;
  };
}
