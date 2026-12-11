import type { OptionKey, SessionSummary, SubjectCode } from '../../../shared/types/domain';

export type ReviewFilter = 'ALL' | 'WRONG' | 'CORRECT' | 'EMPTY' | 'TKP_LOW';

export interface ReviewOption {
  id: number;
  optionKey: OptionKey;
  content: string;
  score: number;
}

export interface ReviewItem {
  number: number;
  id: number;
  subject: SubjectCode;
  topic: string;
  content: string;
  assetPath: string | null;
  explanation: string;
  selectedOptionId: number | null;
  selectedOptionKey: OptionKey | null;
  earnedScore: number;
  maxScore: number;
  isUnanswered: boolean;
  isWrong: boolean;
  isLowTkp: boolean;
  options: ReviewOption[];
}

export interface ReviewResponse {
  session: SessionSummary;
  items: ReviewItem[];
}
