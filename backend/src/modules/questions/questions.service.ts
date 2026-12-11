import fs from 'fs';
import path from 'path';
import type { DatabasePool } from '../../infrastructure/database/connection.js';
import type { SubjectCode } from '../../shared/constants/policy.js';
import { AppError } from '../../shared/errors/AppError.js';
import { createQuestionsRepository } from './questions.repository.js';

export interface TopicSummaryDTO {
  subject: SubjectCode;
  topic: string;
  questionCount: number;
}

export function createQuestionsService(db: DatabasePool, assetsDir: string) {
  const repo = createQuestionsRepository(db);
  const resolvedAssetsBaseDir = path.resolve(assetsDir);

  return {
    async listTopicSummaries(): Promise<TopicSummaryDTO[]> {
      const counts = await repo.listPublishedTopicCounts();
      return counts.map((t) => ({
        subject: t.subject,
        topic: t.topic,
        questionCount: t.question_count,
      }));
    },

    async getPublishedQuestionIds(
      subject: SubjectCode,
      topicOrTopics: string | string[] | null
    ): Promise<number[]> {
      return repo.findPublishedQuestionIds(subject, topicOrTopics);
    },

    async verifyOptionBelongsToQuestion(optionId: number, questionId: number) {
      const opt = await repo.findOptionForQuestion(optionId, questionId);
      if (!opt) {
        throw new AppError(
          400,
          'INVALID_OPTION',
          'Pilihan jawaban tidak valid untuk soal yang dimaksud.'
        );
      }
      return opt;
    },

    resolveSafeAssetPath(filename: string): { filePath: string; isSvg: boolean } {
      if (!/^[a-zA-Z0-9_-]+\.(svg|png|jpg|jpeg|webp)$/.test(filename)) {
        throw new AppError(400, 'INVALID_ASSET_NAME', 'Nama berkas gambar tidak valid.');
      }

      const resolved = path.resolve(resolvedAssetsBaseDir, filename);
      if (!resolved.startsWith(resolvedAssetsBaseDir + path.sep) || !fs.existsSync(resolved)) {
        throw new AppError(404, 'ASSET_NOT_FOUND', 'Gambar soal tidak ditemukan.');
      }

      return { filePath: resolved, isSvg: filename.endsWith('.svg') };
    },
  };
}

export type QuestionsService = ReturnType<typeof createQuestionsService>;
