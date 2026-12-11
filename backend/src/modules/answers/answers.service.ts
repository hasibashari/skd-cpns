import type { DatabasePool, QueryExecutor } from '../../infrastructure/database/connection.js';
import type { OptionKey, SubjectCode } from '../../shared/constants/policy.js';
import { AppError } from '../../shared/errors/AppError.js';
import type { SessionOwner } from '../../shared/types/identity.js';
import type { QuestionsService } from '../questions/index.js';
import type { ExpireSessionCallback, SessionsService } from '../sessions/index.js';
import { createAnswersRepository } from './answers.repository.js';

export function createAnswersService(
  db: DatabasePool,
  deps: {
    sessionsService: SessionsService;
    questionsService: QuestionsService;
  }
) {
  const repo = createAnswersRepository(db);

  return {
    async saveAnswer(
      owner: SessionOwner,
      sessionId: string,
      questionId: number,
      selectedOptionId: number,
      onExpired?: ExpireSessionCallback,
      nowMs: number = Date.now()
    ) {
      if (!Number.isInteger(questionId) || !Number.isInteger(selectedOptionId)) {
        throw new AppError(
          400,
          'INVALID_PAYLOAD',
          'ID soal dan ID pilihan harus berupa angka bulat.'
        );
      }

      const session = await deps.sessionsService.verifyOwnership(owner, sessionId);

      if (session.status !== 'IN_PROGRESS') {
        throw new AppError(
          409,
          'SESSION_FINISHED',
          'Sesi ujian sudah selesai dan tidak dapat diubah.'
        );
      }

      if (session.expires_at !== null && nowMs > Date.parse(session.expires_at)) {
        await onExpired?.(owner, sessionId, nowMs);
        throw new AppError(
          409,
          'SESSION_EXPIRED',
          'Waktu ujian telah habis. Sesi otomatis diselesaikan.'
        );
      }

      if (!(await deps.sessionsService.hasQuestion(sessionId, questionId))) {
        throw new AppError(
          400,
          'QUESTION_NOT_IN_SESSION',
          'Soal tidak termasuk dalam sesi ini.'
        );
      }

      const opt = await deps.questionsService.verifyOptionBelongsToQuestion(
        selectedOptionId,
        questionId
      );

      const answeredAt = new Date(nowMs).toISOString();
      await repo.upsertAnswer(sessionId, questionId, selectedOptionId, answeredAt);

      return {
        sessionId,
        questionId,
        selectedOptionId: opt.id,
        optionKey: opt.option_key,
        answeredAt,
        answeredCount: await repo.countAnswered(sessionId),
      };
    },

    async getSavedAnswersMap(sessionId: string) {
      const rows = await repo.findSavedBySession(sessionId);
      const answers: Record<
        number,
        { selectedOptionId: number | null; optionKey: OptionKey | null }
      > = {};
      for (const ans of rows) {
        if (ans.selected_option_id !== null) {
          answers[ans.question_id] = {
            selectedOptionId: ans.selected_option_id,
            optionKey: ans.option_key,
          };
        }
      }
      return answers;
    },

    async countAnswered(sessionId: string, executor?: QueryExecutor): Promise<number> {
      return repo.countAnswered(sessionId, executor);
    },

    async countAnsweredBatch(sessionIds: string[]): Promise<Map<string, number>> {
      return repo.countAnsweredBatch(sessionIds);
    },

    async calculateSubtestScores(
      sessionId: string,
      executor?: QueryExecutor
    ): Promise<Record<SubjectCode, number>> {
      const rows = await repo.sumScoresBySubject(sessionId, executor);
      const scores: Record<SubjectCode, number> = { TWK: 0, TIU: 0, TKP: 0 };
      for (const r of rows) {
        scores[r.subject] = Number(r.subtotal) || 0;
      }
      return scores;
    },
  };
}

export type AnswersService = ReturnType<typeof createAnswersService>;
