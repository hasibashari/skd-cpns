import { Router } from 'express';
import type { ReviewService } from './review.service.js';
import { createReviewController } from './review.controller.js';

export function createReviewRouter(reviewService: ReviewService): Router {
  const router = Router();
  const controller = createReviewController(reviewService);

  router.get('/:id/review', controller.getReview);

  return router;
}
