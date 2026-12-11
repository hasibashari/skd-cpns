import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// backend/src/app/config -> backend/ -> repo root
const backendRoot = path.resolve(__dirname, '..', '..', '..');
const repoRoot = path.resolve(backendRoot, '..');

// JWT signing secret strictly from env with ephemeral in-memory random fallback
const resolvedJwtSecret =
  process.env.JWT_SECRET && process.env.JWT_SECRET.trim().length >= 16
    ? process.env.JWT_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const corsOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

export const envConfig = {
  port: Number(process.env.PORT) || 3000,
  standaloneBackendPort: Number(process.env.BACKEND_PORT || process.env.PORT) || 3001,
  isProduction: process.env.NODE_ENV === 'production',
  backendRoot,
  repoRoot,
  databaseUrl: process.env.DATABASE_URL || '',
  testDatabaseUrl: process.env.TEST_DATABASE_URL || process.env.DATABASE_URL || '',
  questionAssetsDir: path.resolve(backendRoot, 'public', 'images', 'questions'),
  corsOrigins,
  jwtSecret: resolvedJwtSecret,
  bcryptCost: 10,
  jwtTtlSeconds: 60 * 60 * 24 * 7, // 7 hari
  guestTtlSeconds: 60 * 60 * 24 * 90, // 90 hari
} as const;
