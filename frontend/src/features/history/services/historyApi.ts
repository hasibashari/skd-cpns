import { requestJson } from '../../../shared/services/httpClient';
import type { SessionSummary } from '../../../shared/types/domain';

export const historyApi = {
  listSessions: () => requestJson<{ sessions: SessionSummary[] }>('/api/sessions'),
  deleteSession: (sessionId: string) =>
    requestJson<{ deleted: boolean; sessionId: string }>(`/api/sessions/${sessionId}`, {
      method: 'DELETE',
    }),
  clearSessions: () =>
    requestJson<{ deleted: boolean; deletedCount: number }>('/api/sessions', {
      method: 'DELETE',
    }),
};
