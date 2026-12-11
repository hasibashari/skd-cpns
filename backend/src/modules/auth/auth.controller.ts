import type { Request, Response, NextFunction } from 'express';
import type { AuthService } from './auth.service.js';
import { clearAuthCookie, setAuthCookie } from './auth.crypto.js';
import { validateLoginInput, validateRegisterInput } from './auth.validation.js';

export function createAuthController(authService: AuthService) {
  return {
    me(req: Request, res: Response) {
      const identity = req.identity!;
      res.json({
        mode: identity.mode,
        user: identity.user,
      });
    },

    async register(req: Request, res: Response, next: NextFunction) {
      try {
        const input = validateRegisterInput(req.body);
        const { user, jwt } = await authService.register(input);
        setAuthCookie(req, res, jwt);
        res.status(201).json({ mode: 'USER', user });
      } catch (err) {
        next(err);
      }
    },

    async login(req: Request, res: Response, next: NextFunction) {
      try {
        const input = validateLoginInput(req.body);
        const { user, jwt } = await authService.login(input);
        setAuthCookie(req, res, jwt);
        res.json({ mode: 'USER', user });
      } catch (err) {
        next(err);
      }
    },

    logout(req: Request, res: Response) {
      // Clears auth cookie ONLY — preserves guest cookie and guest history
      clearAuthCookie(req, res);
      res.json({ mode: 'GUEST', user: null });
    },
  };
}
