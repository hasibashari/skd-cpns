import 'dotenv/config';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createDatabase } from '../src/infrastructure/database/connection.js';
import { envConfig } from '../src/app/config/env.js';
import {
  ALL_SEED_QUESTIONS,
  loadSeedData,
  seedDatabase,
  validateSeedData,
} from '../src/infrastructure/database/seeds/seedDatabase.js';
import type { SeedBundle, SeedQuestion } from '../src/infrastructure/database/seeds/types.js';

function cloneDefaultBundle(): SeedBundle {
  return structuredClone(loadSeedData());
}

describe('Modular JSON Seed Loader & Validation', () => {
  it('loads all 220 questions (60 TWK, 70 TIU, 90 TKP), 5 packages, and figural assets from JSON', () => {
    const bundle = loadSeedData();
    assert.equal(bundle.questions.length, 220);
    assert.equal(ALL_SEED_QUESTIONS.length, 220);
    assert.equal(bundle.packages.length, 5);

    const counts = { TWK: 0, TIU: 0, TKP: 0 };
    for (const q of bundle.questions) {
      counts[q.subject] += 1;
    }
    assert.deepEqual(counts, { TWK: 60, TIU: 70, TKP: 90 });

    const simulationPkgs = bundle.packages.filter((p) => p.mode === 'SIMULATION');
    assert.equal(simulationPkgs.length, 2);
    const seenSimSlugs = new Set<string>();
    for (const pkg of simulationPkgs) {
      assert.equal(pkg.questionSlugs.length, 110);
      for (const slug of pkg.questionSlugs) {
        assert.ok(!seenSimSlugs.has(slug), `Soal simulasi tumpang tindih: ${slug}`);
        seenSimSlugs.add(slug);
      }
    }

    const assetQuestions = bundle.questions.filter((q) => q.assetPath !== null && q.assetPath !== undefined);
    assert.equal(assetQuestions.length, 5);
    assert.ok(assetQuestions.every((q) => q.assetPath?.startsWith('/images/questions/')));
  });

  it('recursively loads nested JSON question files in subdirectories', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'skd-seed-recursive-'));
    try {
      const nestedDir = path.join(tmpDir, 'questions', 'twk');
      const pkgDir = path.join(tmpDir, 'packages');
      fs.mkdirSync(nestedDir, { recursive: true });
      fs.mkdirSync(pkgDir, { recursive: true });

      const sampleTwk: SeedQuestion = {
        slug: 'twk-nested-001',
        subject: 'TWK',
        topic: 'Nasionalisme',
        content: 'Contoh soal TWK modular?',
        explanation: 'Pembahasan singkat.',
        options: [
          { key: 'A', content: 'Benar', score: 5 },
          { key: 'B', content: 'Salah 1', score: 0 },
          { key: 'C', content: 'Salah 2', score: 0 },
          { key: 'D', content: 'Salah 3', score: 0 },
          { key: 'E', content: 'Salah 4', score: 0 },
        ],
      };

      fs.writeFileSync(
        path.join(nestedDir, 'nasionalisme.json'),
        JSON.stringify([sampleTwk], null, 2)
      );
      fs.writeFileSync(
        path.join(pkgDir, 'packages.json'),
        JSON.stringify([
          {
            slug: 'latihan-nested-twk',
            title: 'Latihan TWK Nested',
            description: 'Paket uji rekursif.',
            mode: 'PRACTICE',
            subject: 'TWK',
            topic: 'Nasionalisme',
            durationSeconds: null,
            questionSlugs: ['twk-nested-001'],
          },
        ])
      );

      const testSchema = `test_seed_1_${Date.now()}`;
      const db = await createDatabase({
        connectionString: envConfig.testDatabaseUrl,
        schema: testSchema,
      });
      try {
        const res = await seedDatabase(db, tmpDir);
        assert.deepEqual(res, { questionsSeeded: 1, packagesSeeded: 1 });
        const row = (
          await db.query<{ difficulty: string; asset_path: string | null }>(
            `SELECT difficulty, asset_path FROM questions WHERE slug = $1`,
            ['twk-nested-001']
          )
        ).rows[0];
        assert.equal(row.difficulty, 'SEDANG');
        assert.equal(row.asset_path, null);
      } finally {
        await db.query(`DROP SCHEMA IF EXISTS "${testSchema}" CASCADE`);
        await db.close();
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('rejects duplicate question slugs across JSON data', () => {
    const bundle = cloneDefaultBundle();
    bundle.questions[1].slug = bundle.questions[0].slug;
    assert.throws(() => validateSeedData(bundle), /duplikat/i);
  });

  it('rejects invalid option keys or wrong option count', () => {
    const bundleMissingKey = cloneDefaultBundle();
    bundleMissingKey.questions[0].options[4].key = 'A';
    assert.throws(() => validateSeedData(bundleMissingKey), /duplikat|tidak lengkap/i);

    const bundleFourOpts = cloneDefaultBundle();
    (bundleFourOpts.questions[0].options as unknown[]).pop();
    assert.throws(() => validateSeedData(bundleFourOpts), /tepat 5 opsi/i);
  });

  it('rejects invalid TWK/TIU binary scores and invalid TKP score sets', () => {
    const badTwk = cloneDefaultBundle();
    const twk = badTwk.questions.find((q) => q.subject === 'TWK')!;
    twk.options[0].score = 5;
    twk.options[1].score = 5;
    assert.throws(() => validateSeedData(badTwk), /1 opsi skor 5/i);

    const badTkp = cloneDefaultBundle();
    const tkp = badTkp.questions.find((q) => q.subject === 'TKP')!;
    tkp.options[0].score = 5;
    tkp.options[1].score = 5;
    assert.throws(() => validateSeedData(badTkp), /bobot lengkap 1, 2, 3, 4, 5/i);
  });

  it('rejects unknown questionSlugs and invalid SIMULATION subtest distribution', () => {
    const badSlug = cloneDefaultBundle();
    badSlug.packages[1].questionSlugs.push('slug-tidak-ada-999');
    assert.throws(() => validateSeedData(badSlug), /tidak ditemukan/i);

    const badSimDist = cloneDefaultBundle();
    const simPkg = badSimDist.packages.find((p) => p.mode === 'SIMULATION')!;
    simPkg.questionSlugs = simPkg.questionSlugs.slice(1); // 29 TWK instead of 30
    assert.throws(() => validateSeedData(badSimDist), /distribusi soal/i);
  });

  it('validates before starting DB transaction so invalid data writes nothing', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'skd-seed-invalid-'));
    try {
      fs.mkdirSync(path.join(tmpDir, 'questions'), { recursive: true });
      fs.mkdirSync(path.join(tmpDir, 'packages'), { recursive: true });
      fs.writeFileSync(
        path.join(tmpDir, 'questions', 'bad.json'),
        JSON.stringify([
          {
            slug: 'bad-001',
            subject: 'TWK',
            topic: 'Integritas',
            content: 'Soal tidak valid',
            explanation: 'Penjelasan',
            options: [
              { key: 'A', content: 'A', score: 5 },
              { key: 'B', content: 'B', score: 5 },
              { key: 'C', content: 'C', score: 0 },
              { key: 'D', content: 'D', score: 0 },
              { key: 'E', content: 'E', score: 0 },
            ],
          },
        ])
      );
      fs.writeFileSync(path.join(tmpDir, 'packages', 'packages.json'), JSON.stringify([]));

      const testSchema = `test_seed_2_${Date.now()}`;
      const db = await createDatabase({
        connectionString: envConfig.testDatabaseUrl,
        schema: testSchema,
      });
      try {
        await assert.rejects(() => seedDatabase(db, tmpDir), /1 opsi skor 5/i);
        const count = (
          await db.query<{ c: number }>(`SELECT COUNT(*)::int AS c FROM questions`)
        ).rows[0].c;
        assert.equal(count, 0);
      } finally {
        await db.query(`DROP SCHEMA IF EXISTS "${testSchema}" CASCADE`);
        await db.close();
      }
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
