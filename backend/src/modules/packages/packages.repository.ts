import type { DatabasePool } from '../../infrastructure/database/connection.js';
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

export function createPackagesRepository(db: DatabasePool) {
  return {
    async listActivePackages(): Promise<PackageRecord[]> {
      const { rows } = await db.query<PackageRecord>(`
        SELECT id, slug, title, description, mode, subject, topic, duration_seconds, question_count, policy_version
        FROM packages
        WHERE is_active = 1
        ORDER BY CASE WHEN mode = 'SIMULATION' THEN 0 ELSE 1 END, id ASC
      `);
      return rows;
    },

    async findActiveById(id: number): Promise<PackageRecord | undefined> {
      const { rows } = await db.query<PackageRecord>(
        `SELECT id, slug, title, description, mode, subject, topic, duration_seconds, question_count, policy_version
         FROM packages WHERE id = $1 AND is_active = 1`,
        [id]
      );
      return rows[0];
    },

    async findActiveBySlug(slug: string): Promise<PackageRecord | undefined> {
      const { rows } = await db.query<PackageRecord>(
        `SELECT id, slug, title, description, mode, subject, topic, duration_seconds, question_count, policy_version
         FROM packages WHERE slug = $1 AND is_active = 1`,
        [slug]
      );
      return rows[0];
    },

    async findQuestionIdsForPackage(packageId: number): Promise<number[]> {
      const { rows } = await db.query<{ question_id: number }>(
        `SELECT question_id FROM package_questions WHERE package_id = $1 ORDER BY sort_order ASC`,
        [packageId]
      );
      return rows.map((r) => r.question_id);
    },
  };
}
