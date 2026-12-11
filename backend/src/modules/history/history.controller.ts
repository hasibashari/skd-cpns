import type { Request, Response, NextFunction } from 'express';
import { identityToOwner } from '../../shared/types/identity.js';
import type { HistoryService } from './history.service.js';

export function createHistoryController(historyService: HistoryService) {
  return {
    async list(req: Request, res: Response, next: NextFunction) {
      try {
        const sessions = await historyService.listUserSessions(identityToOwner(req.identity));
        res.json({ sessions });
      } catch (err) {
        next(err);
      }
    },

    async remove(req: Request, res: Response, next: NextFunction) {
      try {
        await historyService.deleteSession(identityToOwner(req.identity), req.params.id);
        res.json({ deleted: true, sessionId: req.params.id });
      } catch (err) {
        next(err);
      }
    },

    async clearAll(req: Request, res: Response, next: NextFunction) {
      try {
        const deletedCount = await historyService.clearUserSessions(
          identityToOwner(req.identity)
        );
        res.json({ deleted: true, deletedCount });
      } catch (err) {
        next(err);
      }
    },
  };
}
