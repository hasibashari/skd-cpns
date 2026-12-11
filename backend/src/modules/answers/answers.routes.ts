import { Router } from 'express';
import type { ExpireSessionCallback } from '../sessions/index.js';
import type { AnswersService } from './answers.service.js';
import { createAnswersController } from './answers.controller.js';

export function createAnswersRouter(
  answersService: AnswersService,
  onExpired: ExpireSessionCallback
): Router {
  const router = Router();
  const controller = createAnswersController(answersService, onExpired);

  router.post('/:id/answer', controller.saveByBody);
  router.put('/:id/answers/:questionId', controller.saveByParam);

  return router;
}
