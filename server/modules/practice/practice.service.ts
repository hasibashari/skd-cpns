import type { SubjectCode } from '../../shared/constants/policy.js';
import { AppError } from '../../shared/errors/AppError.js';
import type { QuestionsService } from '../questions/index.js';

export function createPracticeService(questionsService: QuestionsService) {
  return {
    listAvailableTopics() {
      return questionsService.listTopicSummaries();
    },

    resolvePracticeQuestionSet(input: { subject: SubjectCode; topic?: string | null }) {
      if (!['TWK', 'TIU', 'TKP'].includes(input.subject)) {
        throw new AppError(400, 'INVALID_SUBJECT', 'Subtes harus TWK, TIU, atau TKP.');
      }

      const topicFilter = input.topic && input.topic.trim() !== '' ? input.topic.trim() : null;
      const questionIds = questionsService.getPublishedQuestionIds(input.subject, topicFilter);

      if (questionIds.length === 0) {
        throw new AppError(
          400,
          'EMPTY_QUESTION_SET',
          'Tidak ada soal yang tersedia untuk paket atau filter ini.'
        );
      }

      const title = topicFilter
        ? `Latihan ${input.subject} — ${topicFilter}`
        : `Latihan Subtes ${input.subject}`;

      return {
        title,
        mode: 'PRACTICE' as const,
        packageId: null,
        subjectFilter: input.subject,
        topicFilter,
        durationSeconds: null,
        questionIds,
      };
    },
  };
}

export type PracticeService = ReturnType<typeof createPracticeService>;
