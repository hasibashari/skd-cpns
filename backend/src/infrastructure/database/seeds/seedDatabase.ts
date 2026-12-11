import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type Database from 'better-sqlite3';
import {
  SKD_2026_POLICY,
  type OptionKey,
  type SubjectCode,
} from '../../../shared/constants/policy.js';
import type {
  SeedBundle,
  SeedDifficulty,
  SeedOption,
  SeedPackageSpec,
  SeedQuestion,
} from './types.js';

const CURRENT_DIR = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_SEED_DATA_DIR = path.join(CURRENT_DIR, 'data');

const VALID_SUBJECTS = new Set<SubjectCode>(['TWK', 'TIU', 'TKP']);
const VALID_DIFFICULTIES = new Set<SeedDifficulty>(['MUDAH', 'SEDANG', 'SULIT']);
const VALID_OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D', 'E'];
const VALID_OPTION_KEY_SET = new Set<string>(VALID_OPTION_KEYS);

function collectJsonFilesRecursively(rootDir: string): string[] {
  if (!fs.existsSync(rootDir)) {
    throw new Error(`Direktori seed JSON tidak ditemukan: ${rootDir}`);
  }

  const results: string[] = [];

  const walk = (dir: string) => {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(fullPath);
      } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.json')) {
        results.push(fullPath);
      }
    }
  };

  walk(rootDir);
  return results;
}

function readJsonArray<T>(filePath: string): T[] {
  const raw = fs.readFileSync(filePath, 'utf8');
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    throw new Error(`Gagal mem-parsing JSON ${filePath}: ${message}`);
  }

  if (!Array.isArray(parsed)) {
    throw new Error(`File seed ${filePath} harus berisi array JSON.`);
  }

  return parsed as T[];
}

export function loadSeedData(dataDir: string = DEFAULT_SEED_DATA_DIR): SeedBundle {
  const questionsDir = path.join(dataDir, 'questions');
  const packagesDir = path.join(dataDir, 'packages');

  const questionFiles = collectJsonFilesRecursively(questionsDir);
  if (questionFiles.length === 0) {
    throw new Error(`Tidak ada file JSON soal yang ditemukan di ${questionsDir}`);
  }

  const packageFiles = collectJsonFilesRecursively(packagesDir);
  if (packageFiles.length === 0) {
    throw new Error(`Tidak ada file JSON paket yang ditemukan di ${packagesDir}`);
  }

  const questions: SeedQuestion[] = [];
  for (const filePath of questionFiles) {
    const items = readJsonArray<SeedQuestion>(filePath);
    for (const item of items) {
      questions.push(item);
    }
  }

  const packages: SeedPackageSpec[] = [];
  for (const filePath of packageFiles) {
    const items = readJsonArray<SeedPackageSpec>(filePath);
    for (const item of items) {
      packages.push(item);
    }
  }

  return { questions, packages };
}

function validateQuestion(q: SeedQuestion, seenSlugs: Set<string>): void {
  if (!q || typeof q !== 'object') {
    throw new Error('Entri soal harus berupa objek JSON yang valid.');
  }

  if (typeof q.slug !== 'string' || q.slug.trim().length === 0) {
    throw new Error('Setiap soal harus memiliki slug string yang tidak kosong.');
  }

  if (seenSlugs.has(q.slug)) {
    throw new Error(`Slug soal duplikat terdeteksi: "${q.slug}".`);
  }
  seenSlugs.add(q.slug);

  if (!VALID_SUBJECTS.has(q.subject)) {
    throw new Error(`Soal ${q.slug} memiliki subject tidak valid: "${String(q.subject)}".`);
  }

  if (typeof q.topic !== 'string' || q.topic.trim().length === 0) {
    throw new Error(`Soal ${q.slug} harus memiliki topic string yang tidak kosong.`);
  }

  if (q.difficulty !== undefined && !VALID_DIFFICULTIES.has(q.difficulty)) {
    throw new Error(`Soal ${q.slug} memiliki difficulty tidak valid: "${String(q.difficulty)}".`);
  }

  if (typeof q.content !== 'string' || q.content.trim().length === 0) {
    throw new Error(`Soal ${q.slug} harus memiliki content yang tidak kosong.`);
  }

  if (typeof q.explanation !== 'string' || q.explanation.trim().length === 0) {
    throw new Error(`Soal ${q.slug} harus memiliki explanation yang tidak kosong.`);
  }

  if (q.assetPath !== undefined && q.assetPath !== null && typeof q.assetPath !== 'string') {
    throw new Error(`Soal ${q.slug} memiliki assetPath yang tidak valid.`);
  }

  if (!Array.isArray(q.options) || q.options.length !== 5) {
    throw new Error(`Soal ${q.slug} harus memiliki tepat 5 opsi (A-E).`);
  }

  const seenKeys = new Set<string>();
  for (const opt of q.options as SeedOption[]) {
    if (!opt || typeof opt !== 'object') {
      throw new Error(`Opsi pada soal ${q.slug} harus berupa objek.`);
    }
    if (!VALID_OPTION_KEY_SET.has(opt.key)) {
      throw new Error(`Soal ${q.slug} memiliki key opsi tidak valid: "${String(opt.key)}".`);
    }
    if (seenKeys.has(opt.key)) {
      throw new Error(`Soal ${q.slug} memiliki key opsi duplikat: "${opt.key}".`);
    }
    seenKeys.add(opt.key);

    if (typeof opt.content !== 'string' || opt.content.trim().length === 0) {
      throw new Error(`Opsi ${opt.key} pada soal ${q.slug} harus memiliki content tidak kosong.`);
    }

    if (typeof opt.score !== 'number' || !Number.isFinite(opt.score)) {
      throw new Error(`Opsi ${opt.key} pada soal ${q.slug} harus memiliki score numerik.`);
    }
  }

  for (const requiredKey of VALID_OPTION_KEYS) {
    if (!seenKeys.has(requiredKey)) {
      throw new Error(`Soal ${q.slug} tidak lengkap: opsi "${requiredKey}" tidak ditemukan.`);
    }
  }

  if (q.subject === 'TWK' || q.subject === 'TIU') {
    const correctCount = q.options.filter((o) => o.score === 5).length;
    const zeroCount = q.options.filter((o) => o.score === 0).length;
    if (correctCount !== 1 || zeroCount !== 4) {
      throw new Error(
        `Soal ${q.slug} (${q.subject}) harus memiliki tepat 1 opsi skor 5 dan 4 opsi skor 0.`
      );
    }
  } else {
    const sorted = [...q.options].map((o) => o.score).sort((a, b) => a - b);
    if (sorted.join(',') !== '1,2,3,4,5') {
      throw new Error(`Soal TKP ${q.slug} harus memiliki bobot lengkap 1, 2, 3, 4, 5 tanpa duplikat.`);
    }
  }
}

function validatePackage(
  pkg: SeedPackageSpec,
  seenPackageSlugs: Set<string>,
  questionBySlug: Map<string, SeedQuestion>
): void {
  if (!pkg || typeof pkg !== 'object') {
    throw new Error('Entri paket harus berupa objek JSON yang valid.');
  }

  if (typeof pkg.slug !== 'string' || pkg.slug.trim().length === 0) {
    throw new Error('Setiap paket harus memiliki slug string yang tidak kosong.');
  }

  if (seenPackageSlugs.has(pkg.slug)) {
    throw new Error(`Slug paket duplikat terdeteksi: "${pkg.slug}".`);
  }
  seenPackageSlugs.add(pkg.slug);

  if (typeof pkg.title !== 'string' || pkg.title.trim().length === 0) {
    throw new Error(`Paket ${pkg.slug} harus memiliki title yang tidak kosong.`);
  }

  if (typeof pkg.description !== 'string' || pkg.description.trim().length === 0) {
    throw new Error(`Paket ${pkg.slug} harus memiliki description yang tidak kosong.`);
  }

  if (pkg.mode !== 'SIMULATION' && pkg.mode !== 'PRACTICE') {
    throw new Error(`Paket ${pkg.slug} memiliki mode tidak valid: "${String(pkg.mode)}".`);
  }

  if (pkg.subject !== null && !VALID_SUBJECTS.has(pkg.subject)) {
    throw new Error(`Paket ${pkg.slug} memiliki subject tidak valid: "${String(pkg.subject)}".`);
  }

  if (!Array.isArray(pkg.questionSlugs) || pkg.questionSlugs.length === 0) {
    throw new Error(`Paket ${pkg.slug} harus memiliki daftar questionSlugs yang tidak kosong.`);
  }

  const seenInPkg = new Set<string>();
  const subjectCounts: Record<SubjectCode, number> = { TWK: 0, TIU: 0, TKP: 0 };

  for (const slug of pkg.questionSlugs) {
    if (typeof slug !== 'string' || slug.trim().length === 0) {
      throw new Error(`Paket ${pkg.slug} berisi questionSlug tidak valid.`);
    }
    if (seenInPkg.has(slug)) {
      throw new Error(`Paket ${pkg.slug} mereferensikan soal duplikat: "${slug}".`);
    }
    const question = questionBySlug.get(slug);
    if (!question) {
      throw new Error(
        `Paket ${pkg.slug} mereferensikan slug soal yang tidak ditemukan: "${slug}".`
      );
    }
    seenInPkg.add(slug);
    subjectCounts[question.subject] += 1;
  }

  if (pkg.mode === 'SIMULATION') {
    const expected = SKD_2026_POLICY.simulation.distribution;
    if (
      subjectCounts.TWK !== expected.TWK ||
      subjectCounts.TIU !== expected.TIU ||
      subjectCounts.TKP !== expected.TKP
    ) {
      throw new Error(
        `Paket simulasi ${pkg.slug} harus memiliki distribusi soal TWK=${expected.TWK}, TIU=${expected.TIU}, TKP=${expected.TKP} (ditemukan TWK=${subjectCounts.TWK}, TIU=${subjectCounts.TIU}, TKP=${subjectCounts.TKP}).`
      );
    }
  }
}

export function validateSeedData(bundle: SeedBundle): void {
  const seenQuestionSlugs = new Set<string>();
  const questionBySlug = new Map<string, SeedQuestion>();

  for (const q of bundle.questions) {
    validateQuestion(q, seenQuestionSlugs);
    questionBySlug.set(q.slug, q);
  }

  const seenPackageSlugs = new Set<string>();
  for (const pkg of bundle.packages) {
    validatePackage(pkg, seenPackageSlugs, questionBySlug);
  }
}

export const ALL_SEED_QUESTIONS: SeedQuestion[] = loadSeedData().questions;

export function seedDatabase(
  db: Database.Database,
  dataDir: string = DEFAULT_SEED_DATA_DIR
): {
  questionsSeeded: number;
  packagesSeeded: number;
} {
  const bundle = loadSeedData(dataDir);
  validateSeedData(bundle);

  const upsertQuestion = db.prepare(`
    INSERT INTO questions (slug, subject, topic, difficulty, content, explanation, asset_path, source_reference, content_status)
    VALUES (@slug, @subject, @topic, @difficulty, @content, @explanation, @asset_path, @source_reference, 'PUBLISHED')
    ON CONFLICT(slug) DO UPDATE SET
      subject = excluded.subject,
      topic = excluded.topic,
      difficulty = excluded.difficulty,
      content = excluded.content,
      explanation = excluded.explanation,
      asset_path = excluded.asset_path,
      source_reference = excluded.source_reference
  `);

  const selectQuestionId = db.prepare(`SELECT id FROM questions WHERE slug = ?`);

  const upsertOption = db.prepare(`
    INSERT INTO options (question_id, option_key, content, score)
    VALUES (@question_id, @option_key, @content, @score)
    ON CONFLICT(question_id, option_key) DO UPDATE SET
      content = excluded.content,
      score = excluded.score
  `);

  const upsertPackage = db.prepare(`
    INSERT INTO packages (slug, title, description, mode, subject, topic, duration_seconds, question_count, policy_version, is_active)
    VALUES (@slug, @title, @description, @mode, @subject, @topic, @duration_seconds, @question_count, @policy_version, 1)
    ON CONFLICT(slug) DO UPDATE SET
      title = excluded.title,
      description = excluded.description,
      mode = excluded.mode,
      subject = excluded.subject,
      topic = excluded.topic,
      duration_seconds = excluded.duration_seconds,
      question_count = excluded.question_count,
      policy_version = excluded.policy_version,
      is_active = 1
  `);

  const selectPackageId = db.prepare(`SELECT id FROM packages WHERE slug = ?`);
  const deletePackageQuestions = db.prepare(`DELETE FROM package_questions WHERE package_id = ?`);
  const insertPackageQuestion = db.prepare(`
    INSERT INTO package_questions (package_id, question_id, sort_order)
    VALUES (@package_id, @question_id, @sort_order)
  `);

  const runTransaction = db.transaction(() => {
    const slugToId = new Map<string, number>();

    for (const q of bundle.questions) {
      upsertQuestion.run({
        slug: q.slug,
        subject: q.subject,
        topic: q.topic,
        difficulty: q.difficulty ?? 'SEDANG',
        content: q.content,
        explanation: q.explanation,
        asset_path: q.assetPath ?? null,
        source_reference: `Bank Soal SKD 2026 (${SKD_2026_POLICY.version})`,
      });
      const row = selectQuestionId.get(q.slug) as { id: number };
      slugToId.set(q.slug, row.id);

      for (const opt of q.options) {
        upsertOption.run({
          question_id: row.id,
          option_key: opt.key,
          content: opt.content,
          score: opt.score,
        });
      }
    }

    for (const pkg of bundle.packages) {
      upsertPackage.run({
        slug: pkg.slug,
        title: pkg.title,
        description: pkg.description,
        mode: pkg.mode,
        subject: pkg.subject,
        topic: pkg.topic,
        duration_seconds: pkg.durationSeconds,
        question_count: pkg.questionSlugs.length,
        policy_version: SKD_2026_POLICY.version,
      });

      const pkgRow = selectPackageId.get(pkg.slug) as { id: number };
      deletePackageQuestions.run(pkgRow.id);

      pkg.questionSlugs.forEach((questionSlug, idx) => {
        const qId = slugToId.get(questionSlug);
        if (qId !== undefined) {
          insertPackageQuestion.run({
            package_id: pkgRow.id,
            question_id: qId,
            sort_order: idx + 1,
          });
        }
      });
    }
  });

  runTransaction();

  return {
    questionsSeeded: bundle.questions.length,
    packagesSeeded: bundle.packages.length,
  };
}
