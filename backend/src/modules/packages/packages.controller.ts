import type { NextFunction, Request, Response } from 'express';
import { SKD_2026_POLICY } from '../../shared/constants/policy.js';
import type { PracticeService } from '../practice/index.js';
import type { PackagesService } from './packages.service.js';

export function createPackagesController(
  packagesService: PackagesService,
  practiceService: PracticeService
) {
  return {
    async getCatalog(_req: Request, res: Response, next: NextFunction) {
      try {
        const [packages, topics] = await Promise.all([
          packagesService.listActivePackages(),
          practiceService.listAvailableTopics(),
        ]);
        res.json({
          policy: SKD_2026_POLICY,
          packages,
          topics,
        });
      } catch (err) {
        next(err);
      }
    },
  };
}
