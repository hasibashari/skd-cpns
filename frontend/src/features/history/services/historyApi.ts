import { requestJson } from '../../../shared/services/httpClient';
import type { SessionSummary } from '../../../shared/types/domain';

export const historyApi = {
  listSessions: () => requestJson<{ sessions: SessionSummary[] }>('/api/sessions'),
};
