import { Router } from 'express';
import type { PracticeService } from '../practice/index.js';
import type { PackagesService } from './packages.service.js';
import { createPackagesController } from './packages.controller.js';

export function createPackagesRouter(
  packagesService: PackagesService,
  practiceService: PracticeService
): Router {
  const router = Router();
  const controller = createPackagesController(packagesService, practiceService);

  router.get('/', controller.getCatalog);

  return router;
}
