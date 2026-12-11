import crypto from 'crypto';
import { SKD_2026_POLICY, type SubjectCode } from '../../shared/constants/policy.js';
import { AppError } from '../../shared/errors/AppError.js';
import type { QuestionsService } from '../questions/index.js';

function shuffleIds(ids: number[]): number[] {
  const arr = [...ids];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(0, i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function createPracticeService(questionsService: QuestionsService) {
  return {
    async listAvailableTopics() {
      return questionsService.listTopicSummaries();
    },

    async resolvePracticeQuestionSet(input: {
      subject: SubjectCode;
      topic?: string | null;
      topics?: string[] | null;
      limit?: number | null;
      shuffle?: boolean;
    }) {
      if (!['TWK', 'TIU', 'TKP'].includes(input.subject)) {
        throw new AppError(400, 'INVALID_SUBJECT', 'Subtes harus TWK, TIU, atau TKP.');
      }

      let normalizedTopics: string[] = [];
      if (input.topics !== undefined && input.topics !== null) {
        if (!Array.isArray(input.topics) || input.topics.length === 0 || input.topics.length > 50) {
          throw new AppError(400, 'INVALID_TOPICS', 'Pilih minimal 1 topik latihan yang valid.');
        }
        const cleaned: string[] = [];
        for (const item of input.topics) {
          if (typeof item !== 'string' || item.trim().length === 0 || item.trim().length > 120) {
            throw new AppError(400, 'INVALID_TOPICS', 'Nama topik latihan tidak valid.');
          }
          cleaned.push(item.trim());
        }
        normalizedTopics = Array.from(new Set(cleaned));
      } else if (input.topic && input.topic.trim() !== '') {
        normalizedTopics = [input.topic.trim()];
      }

      const topicSummaries = await questionsService.listTopicSummaries();
      const allSubjectTopics = topicSummaries
        .filter((t) => t.subject === input.subject)
        .map((t) => t.topic);

      const coversAllTopics =
        normalizedTopics.length === 0 ||
        (allSubjectTopics.length > 0 &&
          allSubjectTopics.every((t) => normalizedTopics.includes(t)));

      const queryTopics = normalizedTopics.length > 0 ? normalizedTopics : null;
      const baseQuestionIds = await questionsService.getPublishedQuestionIds(
        input.subject,
        queryTopics
      );

      if (baseQuestionIds.length === 0) {
        throw new AppError(
          400,
          'EMPTY_QUESTION_SET',
          'Tidak ada soal yang tersedia untuk paket atau filter ini.'
        );
      }

      const officialMax = SKD_2026_POLICY.simulation.distribution[input.subject];
      const maxAllowedCount = Math.min(officialMax, baseQuestionIds.length);

      const isShuffled =
        input.shuffle === true ||
        (input.shuffle === undefined && baseQuestionIds.length > officialMax);

      let selectedIds = isShuffled ? shuffleIds(baseQuestionIds) : [...baseQuestionIds];

      let targetCount = maxAllowedCount;
      if (input.limit !== undefined && input.limit !== null) {
        if (!Number.isInteger(input.limit) || input.limit < 1) {
          throw new AppError(
            400,
            'INVALID_LIMIT',
            'Jumlah soal drill harus berupa angka bulat minimal 1.'
          );
        }
        targetCount = Math.min(input.limit, maxAllowedCount);
      }

      selectedIds = selectedIds.slice(0, targetCount);
      const isLimited = selectedIds.length < baseQuestionIds.length;

      const topicFilter: string | null = coversAllTopics
        ? null
        : normalizedTopics.join(', ');

      const baseTitle = coversAllTopics
        ? `Latihan ${input.subject}`
        : normalizedTopics.length === 1
          ? `Latihan ${input.subject} — ${normalizedTopics[0]}`
          : `Latihan ${input.subject} (${normalizedTopics.length} Topik)`;

      let title: string;
      if (isLimited || isShuffled) {
        const suffixParts: string[] = [`${selectedIds.length} Soal`];
        if (isShuffled) suffixParts.push('(Acak)');
        title = `${baseTitle} · ${suffixParts.join(' ')}`;
      } else {
        title = coversAllTopics ? `Latihan Subtes ${input.subject}` : baseTitle;
      }

      return {
        title,
        mode: 'PRACTICE' as const,
        packageId: null,
        subjectFilter: input.subject,
        topicFilter,
        durationSeconds: null,
        questionIds: selectedIds,
      };
    },
  };
}

export type PracticeService = ReturnType<typeof createPracticeService>;
