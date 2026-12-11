import crypto from 'crypto';
import path from 'path';

// JWT signing secret strictly from env with ephemeral in-memory random fallback
const resolvedJwtSecret =
  process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16
    ? process.env.JWT_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

export const envConfig = {
  port: Number(process.env.PORT) || 3000,
  isProduction: process.env.NODE_ENV === 'production',
  sqliteDbPath:
    process.env.SQLITE_DB_PATH ||
    path.resolve(process.cwd(), 'data', 'skd_cpns_2026.sqlite'),
  questionAssetsDir: path.resolve(process.cwd(), 'public', 'images', 'questions'),
  jwtSecret: resolvedJwtSecret,
  bcryptCost: 10,
  jwtTtlSeconds: 60 * 60 * 24 * 7, // 7 hari
  guestTtlSeconds: 60 * 60 * 24 * 90, // 90 hari
} as const;
