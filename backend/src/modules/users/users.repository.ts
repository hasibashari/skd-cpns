import type { DatabasePool } from '../../infrastructure/database/connection.js';

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  password_hash: string;
}

export interface PublicUserRecord {
  id: number;
  name: string;
  email: string;
}

export function createUsersRepository(db: DatabasePool) {
  return {
    async findPublicById(id: number): Promise<PublicUserRecord | undefined> {
      const { rows } = await db.query<PublicUserRecord>(
        `SELECT id, name, email FROM users WHERE id = $1`,
        [id]
      );
      return rows[0];
    },

    async findByEmailWithHash(email: string): Promise<UserRecord | undefined> {
      const { rows } = await db.query<UserRecord>(
        `SELECT id, name, email, password_hash FROM users WHERE email = $1`,
        [email]
      );
      return rows[0];
    },

    async existsByEmail(email: string): Promise<boolean> {
      const { rows } = await db.query<{ id: number }>(
        `SELECT id FROM users WHERE email = $1`,
        [email]
      );
      return rows.length > 0;
    },

    async createUser(
      name: string,
      email: string,
      passwordHash: string
    ): Promise<PublicUserRecord> {
      const { rows } = await db.query<{ id: number }>(
        `INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id`,
        [name, email, passwordHash]
      );
      return { id: rows[0].id, name, email };
    },
  };
}
