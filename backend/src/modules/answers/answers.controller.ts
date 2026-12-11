import type { Request, Response, NextFunction } from 'express';
import { identityToOwner } from '../../shared/types/identity.js';
import type { ExpireSessionCallback } from '../sessions/index.js';
import type { AnswersService } from './answers.service.js';

export function createAnswersController(
  answersService: AnswersService,
  onExpired: ExpireSessionCallback
) {
  return {
    async saveByBody(req: Request, res: Response, next: NextFunction) {
      try {
        const questionId = Number(req.body?.questionId);
        const selectedOptionId = Number(req.body?.selectedOptionId);
        const saved = await answersService.saveAnswer(
          identityToOwner(req.identity),
          req.params.id,
          questionId,
          selectedOptionId,
          onExpired
        );
        res.json({ answer: saved });
      } catch (err) {
        next(err);
      }
    },

    async saveByParam(req: Request, res: Response, next: NextFunction) {
      try {
        const questionId = Number(req.params.questionId);
        const selectedOptionId = Number(req.body?.selectedOptionId);
        const saved = await answersService.saveAnswer(
          identityToOwner(req.identity),
          req.params.id,
          questionId,
          selectedOptionId,
          onExpired
        );
        res.json({ answer: saved });
      } catch (err) {
        next(err);
      }
    },
  };
}
