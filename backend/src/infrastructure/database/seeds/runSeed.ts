import 'dotenv/config';
import { createDatabase } from '../connection.js';
import { seedDatabase } from './seedDatabase.js';
import { logger } from '../../logger/logger.js';

async function run() {
  const db = await createDatabase();
  try {
    const seeded = await seedDatabase(db);
    logger.info(
      `Seed berhasil: ${seeded.questionsSeeded} soal & ${seeded.packagesSeeded} paket disinkronkan.`
    );
  } finally {
    await db.close();
  }
}

run().catch((err) => {
  logger.error('Gagal menjalankan seed database', err);
  process.exit(1);
});
