import type { OptionKey, SubjectCode } from '../../../shared/constants/policy.js';

export type { OptionKey };

export interface SeedOption {
  key: OptionKey;
  content: string;
  score: number;
}

export interface SeedQuestion {
  slug: string;
  subject: SubjectCode;
  topic: string;
  difficulty?: 'MUDAH' | 'SEDANG' | 'SULIT';
  content: string;
  explanation: string;
  assetPath?: string | null;
  options: [SeedOption, SeedOption, SeedOption, SeedOption, SeedOption];
}

export function buildBinaryQuestion(
  slug: string,
  subject: 'TWK' | 'TIU',
  topic: string,
  content: string,
  choices: [string, string, string, string, string],
  correctKey: OptionKey,
  explanation: string,
  assetPath: string | null = null,
  difficulty: 'MUDAH' | 'SEDANG' | 'SULIT' = 'SEDANG'
): SeedQuestion {
  const keys: OptionKey[] = ['A', 'B', 'C', 'D', 'E'];
  const options = keys.map((key, idx) => ({
    key,
    content: choices[idx],
    score: key === correctKey ? 5 : 0,
  })) as [SeedOption, SeedOption, SeedOption, SeedOption, SeedOption];

  return {
    slug,
    subject,
    topic,
    difficulty,
    content,
    explanation,
    assetPath,
    options,
  };
}

export function buildTkpQuestion(
  slug: string,
  topic: string,
  content: string,
  optionsWithScores: [
    [string, number],
    [string, number],
    [string, number],
    [string, number],
    [string, number]
  ],
  explanation: string,
  difficulty: 'MUDAH' | 'SEDANG' | 'SULIT' = 'SEDANG'
): SeedQuestion {
  const keys: OptionKey[] = ['A', 'B', 'C', 'D', 'E'];
  const options = keys.map((key, idx) => ({
    key,
    content: optionsWithScores[idx][0],
    score: optionsWithScores[idx][1],
  })) as [SeedOption, SeedOption, SeedOption, SeedOption, SeedOption];

  return {
    slug,
    subject: 'TKP',
    topic,
    difficulty,
    content,
    explanation,
    assetPath: null,
    options,
  };
}
