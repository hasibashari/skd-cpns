import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { envConfig } from './server/app/config/env.js';
import { createApiApp } from './server/app/app.js';
import { createDatabase } from './server/infrastructure/database/connection.js';
import { seedDatabase } from './server/infrastructure/database/seeds/seedDatabase.js';
import { logger } from './server/infrastructure/logger/logger.js';

async function bootstrap() {
  const db = createDatabase();
  const seeded = seedDatabase(db);
  logger.info(`Database siap: ${seeded.questionsSeeded} soal & ${seeded.packagesSeeded} paket.`);

  const app = createApiApp(db);

  if (!envConfig.isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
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
