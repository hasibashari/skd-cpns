import type Database from 'better-sqlite3';
import type { OptionKey } from '../../shared/constants/policy.js';
import { AppError } from '../../shared/errors/AppError.js';
import type { SessionOwner } from '../../shared/types/identity.js';
import type { ResultsService } from '../results/index.js';
import type { SessionsService } from '../sessions/index.js';
import { createReviewRepository } from './review.repository.js';

export function createReviewService(
  db: Database.Database,
  deps: {
    sessionsService: SessionsService;
    resultsService: ResultsService;
  }
) {
  const repo = createReviewRepository(db);

  return {
    getSessionReview(owner: SessionOwner, sessionId: string) {
      const session = deps.sessionsService.verifyOwnership(owner, sessionId);

      if (session.status !== 'FINISHED') {
        throw new AppError(
          409,
          'SESSION_NOT_FINISHED',
          'Pembahasan hanya dapat diakses setelah sesi ujian selesai.'
        );
      }

      const summary = deps.resultsService.formatSessionSummary(session);
      const questionRows = repo.findReviewQuestions(sessionId);
      const optionRows = repo.findReviewOptions(sessionId);

      const optionsByQ = new Map<
        number,
        { id: number; optionKey: OptionKey; content: string; score: number }[]
      >();
      for (const opt of optionRows) {
        const arr = optionsByQ.get(opt.question_id) || [];
        arr.push({
          id: opt.id,
          optionKey: opt.option_key,
          content: opt.content,
          score: opt.score,
        });
        optionsByQ.set(opt.question_id, arr);
      }

      const items = questionRows.map((q) => {
        const opts = optionsByQ.get(q.id) || [];
        const selected = opts.find((o) => o.id === q.selected_option_id) || null;
        const earnedScore = selected ? selected.score : 0;
        const maxScore = Math.max(...opts.map((o) => o.score), 5);
        const isUnanswered = selected === null;
        const isWrong =
          !isUnanswered && (q.subject === 'TWK' || q.subject === 'TIU') && earnedScore === 0;
        const isLowTkp = q.subject === 'TKP' && !isUnanswered && earnedScore < 5;

        return {
          number: q.question_number,
          id: q.id,
          subject: q.subject,
          topic: q.topic,
          content: q.content,
          assetPath: q.asset_path,
          explanation: q.explanation,
          selectedOptionId: q.selected_option_id,
          selectedOptionKey: selected?.optionKey ?? null,
          earnedScore,
          maxScore,
          isUnanswered,
          isWrong,
          isLowTkp,
          options: opts,
        };
      });

      return {
        session: summary,
        items,
      };
    },
  };
}

export type ReviewService = ReturnType<typeof createReviewService>;
