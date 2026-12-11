import { requestJson } from '../../../shared/services/httpClient';
import type { ReviewResponse } from '../types/review.types';

export const reviewApi = {
  getReview: (sessionId: string) =>
    requestJson<ReviewResponse>(`/api/sessions/${encodeURIComponent(sessionId)}/review`),
};
