import type Database from 'better-sqlite3';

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

export function createUsersRepository(db: Database.Database) {
  const findByIdStmt = db.prepare(`SELECT id, name, email FROM users WHERE id = ?`);
  const findByEmailWithHashStmt = db.prepare(
    `SELECT id, name, email, password_hash FROM users WHERE email = ?`
  );
  const existsByEmailStmt = db.prepare(`SELECT id FROM users WHERE email = ?`);
  const insertStmt = db.prepare(
    `INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)`
  );

  return {
    findPublicById(id: number): PublicUserRecord | undefined {
      return findByIdStmt.get(id) as PublicUserRecord | undefined;
    },
    findByEmailWithHash(email: string): UserRecord | undefined {
      return findByEmailWithHashStmt.get(email) as UserRecord | undefined;
    },
    existsByEmail(email: string): boolean {
      return Boolean(existsByEmailStmt.get(email));
    },
    createUser(name: string, email: string, passwordHash: string): PublicUserRecord {
      const info = insertStmt.run(name, email, passwordHash);
      return { id: Number(info.lastInsertRowid), name, email };
    },
  };
}
