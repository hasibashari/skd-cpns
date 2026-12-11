import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { envConfig } from '../../app/config/env.js';

export function createDatabase(dbPath?: string): Database.Database {
  const resolvedPath = dbPath || envConfig.sqliteDbPath;

  if (resolvedPath !== ':memory:') {
    const dir = path.dirname(resolvedPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new Database(resolvedPath);
  db.pragma('foreign_keys = ON');
  if (resolvedPath !== ':memory:') {
    db.pragma('journal_mode = WAL');
  }

  initSchema(db);
  return db;
}

export function initSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE TABLE IF NOT EXISTS packages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      mode TEXT NOT NULL CHECK (mode IN ('SIMULATION', 'PRACTICE')),
      subject TEXT CHECK (subject IN ('TWK', 'TIU', 'TKP') OR subject IS NULL),
      topic TEXT,
      duration_seconds INTEGER,
      question_count INTEGER NOT NULL DEFAULT 0,
      policy_version TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      subject TEXT NOT NULL CHECK (subject IN ('TWK', 'TIU', 'TKP')),
      topic TEXT NOT NULL,
      difficulty TEXT NOT NULL DEFAULT 'SEDANG',
      content TEXT NOT NULL,
      explanation TEXT NOT NULL,
      asset_path TEXT,
      source_reference TEXT NOT NULL DEFAULT 'Bank Soal Internal SKD 2026',
      content_status TEXT NOT NULL DEFAULT 'PUBLISHED',
      created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );

    CREATE TABLE IF NOT EXISTS package_questions (
      package_id INTEGER NOT NULL,
      question_id INTEGER NOT NULL,
      sort_order INTEGER NOT NULL,
      PRIMARY KEY (package_id, question_id),
      FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE CASCADE,
      FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS options (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      question_id INTEGER NOT NULL,
      option_key TEXT NOT NULL CHECK (option_key IN ('A', 'B', 'C', 'D', 'E')),
      content TEXT NOT NULL,
      score INTEGER NOT NULL CHECK (score >= 0 AND score <= 5),
      UNIQUE (question_id, option_key),
      FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS exam_sessions (
      id TEXT PRIMARY KEY,
      user_id INTEGER,
      guest_token_hash TEXT,
      package_id INTEGER,
      title TEXT NOT NULL,
      mode TEXT NOT NULL CHECK (mode IN ('SIMULATION', 'PRACTICE')),
      subject_filter TEXT,
      topic_filter TEXT,
      status TEXT NOT NULL CHECK (status IN ('IN_PROGRESS', 'FINISHED')),
      started_at TEXT NOT NULL,
      expires_at TEXT,
      finished_at TEXT,
      score_twk INTEGER NOT NULL DEFAULT 0,
      score_tiu INTEGER NOT NULL DEFAULT 0,
      score_tkp INTEGER NOT NULL DEFAULT 0,
      total_score INTEGER NOT NULL DEFAULT 0,
      is_passed INTEGER,
      policy_version TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
      FOREIGN KEY (package_id) REFERENCES packages(id) ON DELETE SET NULL,
      CHECK (user_id IS NOT NULL OR guest_token_hash IS NOT NULL)
    );

    CREATE TABLE IF NOT EXISTS session_questions (
      session_id TEXT NOT NULL,
      question_id INTEGER NOT NULL,
      question_number INTEGER NOT NULL,
      PRIMARY KEY (session_id, question_id),
      UNIQUE (session_id, question_number),
      FOREIGN KEY (session_id) REFERENCES exam_sessions(id) ON DELETE CASCADE,
      FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS user_answers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      question_id INTEGER NOT NULL,
      selected_option_id INTEGER,
      answered_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
      UNIQUE (session_id, question_id),
      FOREIGN KEY (session_id) REFERENCES exam_sessions(id) ON DELETE CASCADE,
      FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE,
      FOREIGN KEY (selected_option_id) REFERENCES options(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_exam_sessions_user_finished
      ON exam_sessions(user_id, finished_at DESC);
    CREATE INDEX IF NOT EXISTS idx_exam_sessions_guest_finished
      ON exam_sessions(guest_token_hash, finished_at DESC);
    CREATE INDEX IF NOT EXISTS idx_user_answers_session
      ON user_answers(session_id);
    CREATE INDEX IF NOT EXISTS idx_questions_subject_topic
      ON questions(subject, topic);
    CREATE INDEX IF NOT EXISTS idx_package_questions_order
      ON package_questions(package_id, sort_order);
  `);
}
