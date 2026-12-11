import type { Request, Response, NextFunction } from 'express';
import { identityToOwner } from '../../shared/types/identity.js';
import type { ReviewService } from './review.service.js';

export function createReviewController(reviewService: ReviewService) {
  return {
    async getReview(req: Request, res: Response, next: NextFunction) {
      try {
        const review = await reviewService.getSessionReview(
          identityToOwner(req.identity),
          req.params.id
        );
        res.json(review);
      } catch (err) {
        next(err);
      }
    },
  };
}
