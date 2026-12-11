import type Database from 'better-sqlite3';
import { SKD_2026_POLICY } from '../../../shared/constants/policy.js';
import { TWK_QUESTIONS } from './twkQuestions.js';
import { TIU_QUESTIONS } from './tiuQuestions.js';
import { TKP_QUESTIONS } from './tkpQuestions.js';
import type { SeedQuestion } from './types.js';

export const ALL_SEED_QUESTIONS: SeedQuestion[] = [
  ...TWK_QUESTIONS,
  ...TIU_QUESTIONS,
  ...TKP_QUESTIONS,
];

interface SeedPackageSpec {
  slug: string;
  title: string;
  description: string;
  mode: 'SIMULATION' | 'PRACTICE';
  subject: 'TWK' | 'TIU' | 'TKP' | null;
  topic: string | null;
  durationSeconds: number | null;
  questions: SeedQuestion[];
}

export function seedDatabase(db: Database.Database): {
  questionsSeeded: number;
  packagesSeeded: number;
} {
  for (const q of ALL_SEED_QUESTIONS) {
    if (q.options.length !== 5) {
      throw new Error(`Soal ${q.slug} harus memiliki tepat 5 opsi (A-E).`);
    }
    if (q.subject === 'TWK' || q.subject === 'TIU') {
      const correctCount = q.options.filter((o) => o.score === 5).length;
      const zeroCount = q.options.filter((o) => o.score === 0).length;
      if (correctCount !== 1 || zeroCount !== 4) {
        throw new Error(`Soal ${q.slug} (${q.subject}) harus memiliki tepat 1 opsi skor 5 dan 4 opsi skor 0.`);
      }
    } else {
      const sorted = [...q.options].map((o) => o.score).sort((a, b) => a - b);
      if (sorted.join(',') !== '1,2,3,4,5') {
        throw new Error(`Soal TKP ${q.slug} harus memiliki bobot lengkap 1, 2, 3, 4, 5.`);
      }
    }
  }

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
  const upsertPackageQuestion = db.prepare(`
    INSERT INTO package_questions (package_id, question_id, sort_order)
    VALUES (@package_id, @question_id, @sort_order)
    ON CONFLICT(package_id, question_id) DO UPDATE SET
      sort_order = excluded.sort_order
  `);

  const packagesToSeed: SeedPackageSpec[] = [
    {
      slug: 'simulasi-cat-2026-paket-1',
      title: 'Simulasi CAT SKD 2026 — Paket 1',
      description:
        'Simulasi penuh bergaya CAT BKN Jalur Umum: 30 soal TWK, 35 soal TIU (termasuk Penalaran Matriks & Induktif), dan 45 soal TKP (termasuk Adaptasi TIK) dengan batas waktu 100 menit.',
      mode: 'SIMULATION',
      subject: null,
      topic: null,
      durationSeconds: SKD_2026_POLICY.simulation.durationSeconds,
      questions: ALL_SEED_QUESTIONS,
    },
    {
      slug: 'latihan-twk-2026',
      title: 'Latihan Subtes TWK Lengkap',
      description:
        'Latihan terarah 30 soal Tes Wawasan Kebangsaan mencakup Empat Konsensus Kebangsaan, Nasionalisme, Integritas, Bela Negara, dan Bahasa Negara tanpa batas waktu.',
      mode: 'PRACTICE',
      subject: 'TWK',
      topic: null,
      durationSeconds: null,
      questions: TWK_QUESTIONS,
    },
    {
      slug: 'latihan-tiu-2026',
      title: 'Latihan Subtes TIU Lengkap',
      description:
        'Latihan terarah 35 soal Tes Intelegensi Umum meliputi Kemampuan Verbal, Numerik, dan Figural (Penalaran Matriks, Induktif, Serial, Analogi) tanpa batas waktu.',
      mode: 'PRACTICE',
      subject: 'TIU',
      topic: null,
      durationSeconds: null,
      questions: TIU_QUESTIONS,
    },
    {
      slug: 'latihan-tkp-2026',
      title: 'Latihan Subtes TKP Lengkap',
      description:
        'Latihan terarah 45 soal Tes Karakteristik Pribadi mencakup Pelayanan Publik, Jejaring Kerja, Sosial Budaya, Adaptasi TIK, Profesionalisme, dan Anti Radikalisme.',
      mode: 'PRACTICE',
      subject: 'TKP',
      topic: null,
      durationSeconds: null,
      questions: TKP_QUESTIONS,
    },
  ];

  const runTransaction = db.transaction(() => {
    const slugToId = new Map<string, number>();

    for (const q of ALL_SEED_QUESTIONS) {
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

    for (const pkg of packagesToSeed) {
      upsertPackage.run({
        slug: pkg.slug,
        title: pkg.title,
        description: pkg.description,
        mode: pkg.mode,
        subject: pkg.subject,
        topic: pkg.topic,
        duration_seconds: pkg.durationSeconds,
        question_count: pkg.questions.length,
        policy_version: SKD_2026_POLICY.version,
      });

      const pkgRow = selectPackageId.get(pkg.slug) as { id: number };
      pkg.questions.forEach((q, idx) => {
        const qId = slugToId.get(q.slug);
        if (qId !== undefined) {
          upsertPackageQuestion.run({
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
    questionsSeeded: ALL_SEED_QUESTIONS.length,
    packagesSeeded: packagesToSeed.length,
  };
}
