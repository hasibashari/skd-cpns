import { Router, type Request, type Response } from 'express';
import type { DatabasePool } from '../infrastructure/database/connection.js';
import { SKD_2026_POLICY } from '../shared/constants/policy.js';
import type { SessionOwner } from '../shared/types/identity.js';
import { createUsersService } from '../modules/users/index.js';
import {
  createAuthRouter,
  createAuthService,
  createResolveIdentityMiddleware,
} from '../modules/auth/index.js';
import {
  createQuestionAssetsRouter,
  createQuestionsService,
} from '../modules/questions/index.js';
import { createPackagesRouter, createPackagesService } from '../modules/packages/index.js';
import { createPracticeService } from '../modules/practice/index.js';
import { createSessionsRouter, createSessionsService } from '../modules/sessions/index.js';
import { createAnswersRouter, createAnswersService } from '../modules/answers/index.js';
import { createResultsRouter, createResultsService } from '../modules/results/index.js';
import { createReviewRouter, createReviewService } from '../modules/review/index.js';
import { createHistoryRouter, createHistoryService } from '../modules/history/index.js';

export interface RouteModuleConfig {
  assetsDir: string;
  rateLimitMax?: number;
}

export function createModularRoutes(db: DatabasePool, config: RouteModuleConfig) {
  // Instantiate domain services in strict acyclic dependency order
  const usersService = createUsersService(db);
  const authService = createAuthService(usersService);
  const questionsService = createQuestionsService(db, config.assetsDir);
  const packagesService = createPackagesService(db);
  const practiceService = createPracticeService(questionsService);
  const sessionsService = createSessionsService(db, {
    packagesService,
    practiceService,
  });
  const answersService = createAnswersService(db, {
    sessionsService,
    questionsService,
  });
  const resultsService = createResultsService(db, {
    sessionsService,
    answersService,
  });
  const reviewService = createReviewService(db, {
    sessionsService,
    resultsService,
  });
  const historyService = createHistoryService({
    sessionsService,
    resultsService,
  });

  // Callback injected into sessions & answers to auto-finalize expired sessions without circular imports
  const finalizeExpiredSession = async (
    owner: SessionOwner,
    sessionId: string,
    nowMs: number
  ) => {
    await resultsService.finishSession(owner, sessionId, nowMs);
  };

  const apiRouter = Router();
  apiRouter.use(createResolveIdentityMiddleware(usersService));

  apiRouter.get('/policy', (_req: Request, res: Response) => {
    res.json({ policy: SKD_2026_POLICY });
  });

  apiRouter.use('/auth', createAuthRouter(authService, { rateLimitMax: config.rateLimitMax }));
  apiRouter.use('/packages', createPackagesRouter(packagesService, practiceService));

  // Mount session-scoped domain routers cleanly without changing any URL contract
  apiRouter.use('/sessions', createHistoryRouter(historyService));
  apiRouter.use('/sessions', createReviewRouter(reviewService));
  apiRouter.use('/sessions', createResultsRouter(resultsService));
  apiRouter.use('/sessions', createAnswersRouter(answersService, finalizeExpiredSession));
  apiRouter.use(
    '/sessions',
    createSessionsRouter(sessionsService, {
      getSavedAnswers: (sessionId) => answersService.getSavedAnswersMap(sessionId),
      onExpired: finalizeExpiredSession,
    })
  );

  const assetsRouter = createQuestionAssetsRouter(questionsService);

  return {
    apiRouter,
    assetsRouter,
    services: {
      usersService,
      authService,
      questionsService,
      packagesService,
      practiceService,
      sessionsService,
      answersService,
      resultsService,
      reviewService,
      historyService,
    },
  };
}
