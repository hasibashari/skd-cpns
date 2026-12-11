import 'dotenv/config';
import { envConfig } from './app/config/env.js';
import { createApiApp } from './app/app.js';
import { createDatabase } from './infrastructure/database/connection.js';
import { logger } from './infrastructure/logger/logger.js';

/**
 * Pure standalone Backend API server entry point.
 * Contains zero dependencies on Vite or frontend assets.
 */
async function startBackendServer() {
  const db = await createDatabase();
  logger.info('Database siap.');

  const app = createApiApp(db);
  const port = envConfig.standaloneBackendPort;

  app.listen(port, '0.0.0.0', () => {
    logger.info(`Backend API berjalan di http://0.0.0.0:${port}`);
  });
}

startBackendServer().catch((err) => {
  logger.error('Gagal menjalankan backend API server', err);
  process.exit(1);
});
