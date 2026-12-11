import type { DatabasePool, QueryExecutor } from '../../infrastructure/database/connection.js';
import type { OptionKey, SubjectCode } from '../../shared/constants/policy.js';

export interface SavedAnswerRecord {
  question_id: number;
  selected_option_id: number | null;
  option_key: OptionKey | null;
}

export interface SubjectScoreRow {
  subject: SubjectCode;
  subtotal: number;
}

export function createAnswersRepository(db: DatabasePool) {
  return {
    async upsertAnswer(
      sessionId: string,
      questionId: number,
      selectedOptionId: number,
      answeredAt: string
    ): Promise<void> {
      await db.query(
        `INSERT INTO user_answers (session_id, question_id, selected_option_id, answered_at)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT(session_id, question_id) DO UPDATE SET
           selected_option_id = EXCLUDED.selected_option_id,
           answered_at = EXCLUDED.answered_at`,
        [sessionId, questionId, selectedOptionId, answeredAt]
      );
    },

    async countAnswered(sessionId: string, executor: QueryExecutor = db): Promise<number> {
      const { rows } = await executor.query<{ answered_count: number }>(
        `SELECT COUNT(*)::int AS answered_count
         FROM user_answers
         WHERE session_id = $1 AND selected_option_id IS NOT NULL`,
        [sessionId]
      );
      return rows[0].answered_count;
    },

    async countAnsweredBatch(sessionIds: string[]): Promise<Map<string, number>> {
      const map = new Map<string, number>();
      if (sessionIds.length === 0) return map;

      const { rows } = await db.query<{ session_id: string; answered_count: number }>(
        `SELECT session_id, COUNT(*)::int AS answered_count
         FROM user_answers
         WHERE session_id = ANY($1::text[]) AND selected_option_id IS NOT NULL
         GROUP BY session_id`,
        [sessionIds]
      );
      for (const r of rows) {
        map.set(r.session_id, r.answered_count);
      }
      return map;
    },

    async findSavedBySession(sessionId: string): Promise<SavedAnswerRecord[]> {
      const { rows } = await db.query<SavedAnswerRecord>(
        `SELECT ua.question_id, ua.selected_option_id, o.option_key
         FROM user_answers ua
         LEFT JOIN options o ON o.id = ua.selected_option_id
         WHERE ua.session_id = $1`,
        [sessionId]
      );
      return rows;
    },

    async sumScoresBySubject(
      sessionId: string,
      executor: QueryExecutor = db
    ): Promise<SubjectScoreRow[]> {
      const { rows } = await executor.query<SubjectScoreRow>(
        `SELECT q.subject, COALESCE(SUM(o.score), 0)::int AS subtotal
         FROM user_answers ua
         JOIN session_questions sq
           ON sq.session_id = ua.session_id AND sq.question_id = ua.question_id
         JOIN questions q ON q.id = ua.question_id
         JOIN options o ON o.id = ua.selected_option_id AND o.question_id = ua.question_id
         WHERE ua.session_id = $1
         GROUP BY q.subject`,
        [sessionId]
      );
      return rows;
    },
  };
}
