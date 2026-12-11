import express from 'express';
import cookieParser from 'cookie-parser';
import type Database from 'better-sqlite3';
import type { CallerIdentity } from '../shared/types/identity.js';
import { csrfProtectionMiddleware } from '../shared/middleware/csrf.js';
import { errorHandlerMiddleware } from '../shared/middleware/errorHandler.js';
import { envConfig } from './config/env.js';
import { createModularRoutes } from './routes.js';

declare global {
  namespace Express {
    interface Request {
      identity?: CallerIdentity;
    }
  }
}

export interface CreateAppOptions {
  rateLimitMax?: number;
  assetsDir?: string;
}

export function createApiApp(db: Database.Database, options: CreateAppOptions = {}) {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '128kb' }));
  app.use(cookieParser());

  const { apiRouter, assetsRouter } = createModularRoutes(db, {
    assetsDir: options.assetsDir || envConfig.questionAssetsDir,
    rateLimitMax: options.rateLimitMax,
  });

  app.use('/images/questions', assetsRouter);
  app.use('/api', csrfProtectionMiddleware, apiRouter);
  app.use(errorHandlerMiddleware);

  return app;
}
