import { Router } from 'express';
import { createRateLimiter } from '../../shared/middleware/rateLimit.js';
import type { AuthService } from './auth.service.js';
import { createAuthController } from './auth.controller.js';

export function createAuthRouter(
  authService: AuthService,
  options: { rateLimitMax?: number } = {}
): Router {
  const router = Router();
  const controller = createAuthController(authService);
  const authRateLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    maxRequests: options.rateLimitMax ?? 25,
  });

  router.get('/me', controller.me);
  router.post('/register', authRateLimiter, controller.register);
  router.post('/login', authRateLimiter, controller.login);
  router.post('/logout', controller.logout);

  return router;
}
