import type { OptionKey, SubjectCode } from '../../../shared/constants/policy.js';

export type { OptionKey, SubjectCode };

export type SeedDifficulty = 'MUDAH' | 'SEDANG' | 'SULIT';
export type SeedPackageMode = 'SIMULATION' | 'PRACTICE';

export interface SeedOption {
  key: OptionKey;
  content: string;
  score: number;
}

export interface SeedQuestion {
  slug: string;
  subject: SubjectCode;
  topic: string;
  difficulty?: SeedDifficulty;
  content: string;
  explanation: string;
  assetPath?: string | null;
  options: [SeedOption, SeedOption, SeedOption, SeedOption, SeedOption];
}

export interface SeedPackageSpec {
  slug: string;
  title: string;
  description: string;
  mode: SeedPackageMode;
  subject: SubjectCode | null;
  topic: string | null;
  durationSeconds: number | null;
  questionSlugs: string[];
}

export interface SeedBundle {
  questions: SeedQuestion[];
  packages: SeedPackageSpec[];
}
