import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { envConfig } from './backend/src/app/config/env.js';
import { createApiApp } from './backend/src/app/app.js';
import { createDatabase } from './backend/src/infrastructure/database/connection.js';
import { seedDatabase } from './backend/src/infrastructure/database/seeds/seedDatabase.js';
import { logger } from './backend/src/infrastructure/logger/logger.js';

/**
 * Unified runtime entry point on port 3000 (serves backend API + frontend SPA).
 * For independent development, use `npm run dev:backend` and `npm run dev:frontend`.
 */
async function bootstrap() {
  const db = createDatabase();
  const seeded = seedDatabase(db);
  logger.info(`Database siap: ${seeded.questionsSeeded} soal & ${seeded.packagesSeeded} paket.`);

  const app = createApiApp(db);
  const frontendDir = path.resolve(envConfig.repoRoot, 'frontend');

  if (!envConfig.isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      root: frontendDir,
      configFile: path.resolve(frontendDir, 'vite.config.ts'),
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(frontendDir, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/images/')) {
        next();
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  app.listen(envConfig.port, '0.0.0.0', () => {
    logger.info(`Server berjalan di http://0.0.0.0:${envConfig.port}`);
  });
}

bootstrap().catch((err) => {
  logger.error('Gagal menjalankan server', err);
  process.exit(1);
});
