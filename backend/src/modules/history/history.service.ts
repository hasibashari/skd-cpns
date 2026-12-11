import type { SessionOwner } from '../../shared/types/identity.js';
import type { ResultsService } from '../results/index.js';
import type { SessionsService } from '../sessions/index.js';

export function createHistoryService(deps: {
  sessionsService: SessionsService;
  resultsService: ResultsService;
}) {
  return {
    listUserSessions(owner: SessionOwner) {
      const rows = deps.sessionsService.listOwnedSessions(owner);
      return rows.map((row) => deps.resultsService.formatSessionSummary(row));
    },
  };
}

export type HistoryService = ReturnType<typeof createHistoryService>;
