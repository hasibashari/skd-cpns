import { Router } from 'express';
import type {
  ExpireSessionCallback,
  SavedAnswersLookup,
  SessionsService,
} from './sessions.service.js';
import { createSessionsController } from './sessions.controller.js';

export function createSessionsRouter(
  sessionsService: SessionsService,
  callbacks: {
    getSavedAnswers: SavedAnswersLookup;
    onExpired: ExpireSessionCallback;
  }
): Router {
  const router = Router();
  const controller = createSessionsController(sessionsService, callbacks);

  router.post('/start', controller.start);
  router.get('/:id', controller.getActive);

  return router;
}
