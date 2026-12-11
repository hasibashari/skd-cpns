import express from 'express';
import cookieParser from 'cookie-parser';
import type { DatabasePool } from '../infrastructure/database/connection.js';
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
  corsOrigins?: readonly string[];
}

export function createApiApp(db: DatabasePool, options: CreateAppOptions = {}) {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '128kb' }));
  app.use(cookieParser());

  // Optional strict allowlist CORS for split-origin deployments (credentials enabled)
  const allowedOrigins = options.corsOrigins ?? envConfig.corsOrigins;
  if (allowedOrigins.length > 0) {
    app.use((req, res, next) => {
      const origin = req.headers.origin;
      if (origin && allowedOrigins.includes(origin)) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Requested-With');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      }
      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }
      next();
    });
  }

  const { apiRouter, assetsRouter } = createModularRoutes(db, {
    assetsDir: options.assetsDir || envConfig.questionAssetsDir,
    rateLimitMax: options.rateLimitMax,
  });

  app.use('/images/questions', assetsRouter);
  app.use('/api', csrfProtectionMiddleware, apiRouter);
  app.use(errorHandlerMiddleware);

  return app;
}
