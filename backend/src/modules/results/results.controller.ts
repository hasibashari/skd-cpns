import type { Request, Response, NextFunction } from 'express';
import { identityToOwner } from '../../shared/types/identity.js';
import type { ResultsService } from './results.service.js';

export function createResultsController(resultsService: ResultsService) {
  return {
    async finish(req: Request, res: Response, next: NextFunction) {
      try {
        const summary = await resultsService.finishSession(
          identityToOwner(req.identity),
          req.params.id
        );
        res.json({ session: summary });
      } catch (err) {
        next(err);
      }
    },
  };
}
