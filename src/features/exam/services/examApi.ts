import { requestJson } from '../../../shared/services/httpClient';
import type { OptionKey, SessionSummary } from '../../../shared/types/domain';
import type {
  ActiveSession,
  StartSessionInput,
  StartSessionResponse,
} from '../types/exam.types';

export const examApi = {
  startSession: (payload: StartSessionInput) =>
    requestJson<StartSessionResponse>('/api/sessions/start', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getSession: (sessionId: string) =>
    requestJson<{ session: ActiveSession }>(`/api/sessions/${encodeURIComponent(sessionId)}`),

  saveAnswer: (sessionId: string, questionId: number, selectedOptionId: number) =>
    requestJson<{
      answer: {
        sessionId: string;
        questionId: number;
        selectedOptionId: number;
        optionKey: OptionKey;
        answeredAt: string;
        answeredCount: number;
      };
    }>(`/api/sessions/${encodeURIComponent(sessionId)}/answer`, {
      method: 'POST',
      body: JSON.stringify({ questionId, selectedOptionId }),
    }),

  finishSession: (sessionId: string) =>
    requestJson<{ session: SessionSummary }>(
      `/api/sessions/${encodeURIComponent(sessionId)}/finish`,
      { method: 'POST' }
    ),
};
