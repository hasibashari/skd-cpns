import type Database from 'better-sqlite3';
import { createUsersRepository } from './users.repository.js';

export function createUsersService(db: Database.Database) {
  const repo = createUsersRepository(db);

  return {
    getPublicUserById(id: number) {
      return repo.findPublicById(id) ?? null;
    },
    findUserWithPasswordByEmail(email: string) {
      return repo.findByEmailWithHash(email) ?? null;
    },
    isEmailRegistered(email: string): boolean {
      return repo.existsByEmail(email);
    },
    createUser(input: { name: string; email: string; passwordHash: string }) {
      return repo.createUser(input.name, input.email, input.passwordHash);
    },
  };
}

export type UsersService = ReturnType<typeof createUsersService>;
