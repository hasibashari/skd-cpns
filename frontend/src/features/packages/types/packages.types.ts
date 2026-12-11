import type { PackageMode, PolicyConfig, SubjectCode } from '../../../shared/types/domain';

export interface PackageItem {
  id: number;
  slug: string;
  title: string;
  description: string;
  mode: PackageMode;
  subject: SubjectCode | null;
  topic: string | null;
  durationSeconds: number | null;
  questionCount: number;
  policyVersion: string;
}

export interface TopicSummary {
  subject: SubjectCode;
  topic: string;
  questionCount: number;
}

export interface CatalogResponse {
  policy: PolicyConfig;
  packages: PackageItem[];
  topics: TopicSummary[];
}
