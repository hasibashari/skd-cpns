import { AppError } from '../../shared/errors/AppError.js';
import type { UsersService } from '../users/index.js';
import { hashPassword, signAuthJwt, verifyPassword } from './auth.crypto.js';

export function createAuthService(usersService: UsersService) {
  return {
    async register(input: { name: string; email: string; password: string }) {
      if (await usersService.isEmailRegistered(input.email)) {
        throw new AppError(409, 'EMAIL_EXISTS', 'Alamat email sudah terdaftar. Silakan masuk.');
      }

      const passwordHash = await hashPassword(input.password);
      const user = await usersService.createUser({
        name: input.name,
        email: input.email,
        passwordHash,
      });
      const jwt = signAuthJwt(user);
      return { user, jwt };
    },

    async login(input: { email: string; password: string }) {
      const dbUser = await usersService.findUserWithPasswordByEmail(input.email);
      if (!dbUser) {
        throw new AppError(401, 'INVALID_CREDENTIALS', 'Email atau kata sandi salah.');
      }

      const valid = await verifyPassword(input.password, dbUser.password_hash);
      if (!valid) {
        throw new AppError(401, 'INVALID_CREDENTIALS', 'Email atau kata sandi salah.');
      }

      const user = { id: dbUser.id, name: dbUser.name, email: dbUser.email };
      const jwt = signAuthJwt(user);
      return { user, jwt };
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;
