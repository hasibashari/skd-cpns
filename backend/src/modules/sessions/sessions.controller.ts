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
    async start(req: Request, res: Response, next: NextFunction) {
      try {
        const body = req.body ?? {};
        const hasLimit = body.limit !== undefined && body.limit !== null;
        const limit = hasLimit
          ? typeof body.limit === 'number' && Number.isFinite(body.limit)
            ? body.limit
            : Number.NaN
          : undefined;
        const shuffle = typeof body.shuffle === 'boolean' ? body.shuffle : undefined;
        const hasTopics = body.topics !== undefined && body.topics !== null;
        const topics = hasTopics ? body.topics : undefined;

        const result = await sessionsService.startSession(identityToOwner(req.identity), {
          packageId: typeof body.packageId === 'number' ? body.packageId : undefined,
          packageSlug: typeof body.packageSlug === 'string' ? body.packageSlug : undefined,
          subject: typeof body.subject === 'string' ? (body.subject as SubjectCode) : undefined,
          topic: typeof body.topic === 'string' ? body.topic : null,
          topics,
          limit,
          shuffle,
        });
        res.status(201).json({ session: result });
      } catch (err) {
        next(err);
      }
    },

    async getActive(req: Request, res: Response, next: NextFunction) {
      try {
        const session = await sessionsService.getActiveSession(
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
