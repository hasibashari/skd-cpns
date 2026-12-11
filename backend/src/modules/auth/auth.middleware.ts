import type { Request, Response, NextFunction } from 'express';
import type { UsersService } from '../users/index.js';
import type { AuthUserDTO } from '../../shared/types/identity.js';
import {
  AUTH_COOKIE_NAME,
  GUEST_COOKIE_NAME,
  generateGuestToken,
  hashGuestToken,
  setGuestCookie,
  verifyAuthJwt,
} from './auth.crypto.js';

export function createResolveIdentityMiddleware(usersService: UsersService) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const authCookie = req.cookies?.[AUTH_COOKIE_NAME] as string | undefined;
      let user: AuthUserDTO | null = null;

      if (authCookie) {
        const payload = verifyAuthJwt(authCookie);
        if (payload) {
          const dbUser = await usersService.getPublicUserById(payload.sub);
          if (dbUser) {
            user = dbUser;
          }
        }
      }

      let rawGuestToken = req.cookies?.[GUEST_COOKIE_NAME] as string | undefined;
      if (!rawGuestToken || !/^[a-f0-9]{64}$/.test(rawGuestToken)) {
        rawGuestToken = generateGuestToken();
        setGuestCookie(req, res, rawGuestToken);
      }
      const guestTokenHash = hashGuestToken(rawGuestToken);

      req.identity = {
        mode: user ? 'USER' : 'GUEST',
        user,
        guestTokenHash,
      };

      next();
    } catch (err) {
      next(err);
    }
  };
}
