import type { Request, Response } from 'express';
import { SKD_2026_POLICY } from '../../shared/constants/policy.js';
import type { PracticeService } from '../practice/index.js';
import type { PackagesService } from './packages.service.js';

export function createPackagesController(
  packagesService: PackagesService,
  practiceService: PracticeService
) {
  return {
    getCatalog(_req: Request, res: Response) {
      res.json({
        policy: SKD_2026_POLICY,
        packages: packagesService.listActivePackages(),
        topics: practiceService.listAvailableTopics(),
      });
    },
  };
}
