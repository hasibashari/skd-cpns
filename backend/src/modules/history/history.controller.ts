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
  };
}
