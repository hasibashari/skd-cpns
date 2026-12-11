import type { DatabasePool } from '../../infrastructure/database/connection.js';
import { createUsersRepository } from './users.repository.js';

export function createUsersService(db: DatabasePool) {
  const repo = createUsersRepository(db);

  return {
    async getPublicUserById(id: number) {
      return (await repo.findPublicById(id)) ?? null;
    },
    async findUserWithPasswordByEmail(email: string) {
      return (await repo.findByEmailWithHash(email)) ?? null;
    },
    async isEmailRegistered(email: string): Promise<boolean> {
      return repo.existsByEmail(email);
    },
    async createUser(input: { name: string; email: string; passwordHash: string }) {
      return repo.createUser(input.name, input.email, input.passwordHash);
    },
  };
}

export type UsersService = ReturnType<typeof createUsersService>;
