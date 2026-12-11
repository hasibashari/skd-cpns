import type Database from 'better-sqlite3';
import { AppError } from '../../shared/errors/AppError.js';
import { createPackagesRepository } from './packages.repository.js';

export function createPackagesService(db: Database.Database) {
  const repo = createPackagesRepository(db);

  return {
    listActivePackages() {
      return repo.listActivePackages().map((p) => ({
        id: p.id,
        slug: p.slug,
        title: p.title,
        description: p.description,
        mode: p.mode,
        subject: p.subject,
        topic: p.topic,
        durationSeconds: p.duration_seconds,
        questionCount: p.question_count,
        policyVersion: p.policy_version,
      }));
    },

    resolvePackageQuestionSet(selector: { packageId?: number; packageSlug?: string }) {
      const pkg =
        selector.packageId !== undefined
          ? repo.findActiveById(selector.packageId)
          : selector.packageSlug !== undefined
          ? repo.findActiveBySlug(selector.packageSlug)
          : undefined;

      if (!pkg) {
        throw new AppError(404, 'PACKAGE_NOT_FOUND', 'Paket ujian tidak ditemukan atau tidak aktif.');
      }

      const questionIds = repo.findQuestionIdsForPackage(pkg.id);
      if (questionIds.length === 0) {
        throw new AppError(
          400,
          'EMPTY_QUESTION_SET',
          'Tidak ada soal yang tersedia untuk paket atau filter ini.'
        );
      }

      return {
        packageId: pkg.id,
        title: pkg.title,
        mode: pkg.mode,
        subjectFilter: pkg.subject,
        topicFilter: pkg.topic,
        durationSeconds: pkg.duration_seconds,
        questionIds,
      };
    },
  };
}

export type PackagesService = ReturnType<typeof createPackagesService>;
