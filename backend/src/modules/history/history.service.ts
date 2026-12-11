import type { SessionOwner } from '../../shared/types/identity.js';
import type { ResultsService } from '../results/index.js';
import type { SessionsService } from '../sessions/index.js';

export function createHistoryService(deps: {
  sessionsService: SessionsService;
  resultsService: ResultsService;
}) {
  return {
    async listUserSessions(owner: SessionOwner) {
      const rows = await deps.sessionsService.listOwnedSessions(owner);
      return Promise.all(rows.map((row) => deps.resultsService.formatSessionSummary(row)));
    },

    async deleteSession(owner: SessionOwner, sessionId: string) {
      await deps.sessionsService.deleteOwnedSession(owner, sessionId);
    },

    async clearUserSessions(owner: SessionOwner) {
      return deps.sessionsService.deleteAllOwnedSessions(owner);
    },
  };
}

export type HistoryService = ReturnType<typeof createHistoryService>;
