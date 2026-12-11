import type { Request, Response, NextFunction } from 'express';
import type { SubjectCode } from '../../shared/constants/policy.js';
import { identityToOwner } from '../../shared/types/identity.js';
import type {
  ExpireSessionCallback,
  SavedAnswersLookup,
  SessionsService,
} from './sessions.service.js';

export function createSessionsController(
  sessionsService: SessionsService,
  callbacks: {
    getSavedAnswers: SavedAnswersLookup;
    onExpired: ExpireSessionCallback;
  }
) {
  return {
    start(req: Request, res: Response, next: NextFunction) {
      try {
        const body = req.body ?? {};
        const result = sessionsService.startSession(identityToOwner(req.identity), {
          packageId: typeof body.packageId === 'number' ? body.packageId : undefined,
          packageSlug: typeof body.packageSlug === 'string' ? body.packageSlug : undefined,
          subject: typeof body.subject === 'string' ? (body.subject as SubjectCode) : undefined,
          topic: typeof body.topic === 'string' ? body.topic : null,
        });
        res.status(201).json({ session: result });
      } catch (err) {
        next(err);
      }
    },

    getActive(req: Request, res: Response, next: NextFunction) {
      try {
        const session = sessionsService.getActiveSession(
          identityToOwner(req.identity),
          req.params.id,
          callbacks
        );
        res.json({ session });
      } catch (err) {
        next(err);
      }
    },
  };
}
