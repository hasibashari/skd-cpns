import type Database from 'better-sqlite3';
import type { PackageMode, SubjectCode } from '../../shared/constants/policy.js';

export interface PackageRecord {
  id: number;
  slug: string;
  title: string;
  description: string;
  mode: PackageMode;
  subject: SubjectCode | null;
  topic: string | null;
  duration_seconds: number | null;
  question_count: number;
  policy_version: string;
}

export function createPackagesRepository(db: Database.Database) {
  const listActiveStmt = db.prepare(`
    SELECT id, slug, title, description, mode, subject, topic, duration_seconds, question_count, policy_version
    FROM packages
    WHERE is_active = 1
    ORDER BY CASE WHEN mode = 'SIMULATION' THEN 0 ELSE 1 END, id ASC
  `);

  const findActiveByIdStmt = db.prepare(
    `SELECT id, slug, title, description, mode, subject, topic, duration_seconds, question_count, policy_version FROM packages WHERE id = ? AND is_active = 1`
  );

  const findActiveBySlugStmt = db.prepare(
    `SELECT id, slug, title, description, mode, subject, topic, duration_seconds, question_count, policy_version FROM packages WHERE slug = ? AND is_active = 1`
  );

  const findQuestionIdsByPackageStmt = db.prepare(
    `SELECT question_id FROM package_questions WHERE package_id = ? ORDER BY sort_order ASC`
  );

  return {
    listActivePackages(): PackageRecord[] {
      return listActiveStmt.all() as PackageRecord[];
    },

    findActiveById(id: number): PackageRecord | undefined {
      return findActiveByIdStmt.get(id) as PackageRecord | undefined;
    },

    findActiveBySlug(slug: string): PackageRecord | undefined {
      return findActiveBySlugStmt.get(slug) as PackageRecord | undefined;
    },

    findQuestionIdsForPackage(packageId: number): number[] {
      const rows = findQuestionIdsByPackageStmt.all(packageId) as { question_id: number }[];
      return rows.map((r) => r.question_id);
    },
  };
}
