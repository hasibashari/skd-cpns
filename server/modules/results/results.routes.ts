import { Router } from 'express';
import type { ResultsService } from './results.service.js';
import { createResultsController } from './results.controller.js';

export function createResultsRouter(resultsService: ResultsService): Router {
  const router = Router();
  const controller = createResultsController(resultsService);

  router.post('/:id/finish', controller.finish);

  return router;
}
