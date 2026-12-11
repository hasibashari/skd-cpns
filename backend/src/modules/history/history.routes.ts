import { Router } from 'express';
import type { HistoryService } from './history.service.js';
import { createHistoryController } from './history.controller.js';

export function createHistoryRouter(historyService: HistoryService): Router {
  const router = Router();
  const controller = createHistoryController(historyService);

  router.get('/', controller.list);
  router.delete('/', controller.clearAll);
  router.delete('/:id', controller.remove);

  return router;
}
