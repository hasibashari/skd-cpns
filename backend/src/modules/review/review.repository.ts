import type { DatabasePool } from '../../infrastructure/database/connection.js';
import type { OptionKey, SubjectCode } from '../../shared/constants/policy.js';

export interface ReviewQuestionRecord {
  question_number: number;
  id: number;
  subject: SubjectCode;
  topic: string;
  content: string;
  explanation: string;
  asset_path: string | null;
  selected_option_id: number | null;
}

export interface ReviewOptionRecord {
  id: number;
  question_id: number;
  option_key: OptionKey;
  content: string;
  score: number;
}

export function createReviewRepository(db: DatabasePool) {
  return {
    async findReviewQuestions(sessionId: string): Promise<ReviewQuestionRecord[]> {
      const { rows } = await db.query<ReviewQuestionRecord>(
        `SELECT
          sq.question_number,
          q.id,
          q.subject,
          q.topic,
          q.content,
          q.explanation,
          q.asset_path,
          ua.selected_option_id
        FROM session_questions sq
        JOIN questions q ON q.id = sq.question_id
        LEFT JOIN user_answers ua
          ON ua.session_id = sq.session_id AND ua.question_id = sq.question_id
        WHERE sq.session_id = $1
        ORDER BY sq.question_number ASC`,
        [sessionId]
      );
      return rows;
    },

    async findReviewOptions(sessionId: string): Promise<ReviewOptionRecord[]> {
      const { rows } = await db.query<ReviewOptionRecord>(
        `SELECT
          o.id,
          o.question_id,
          o.option_key,
          o.content,
          o.score
        FROM options o
        JOIN session_questions sq ON sq.question_id = o.question_id
        WHERE sq.session_id = $1
        ORDER BY o.option_key ASC`,
        [sessionId]
      );
      return rows;
    },
  };
}
