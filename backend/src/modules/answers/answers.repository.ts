import type Database from 'better-sqlite3';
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

export function createAnswersRepository(db: Database.Database) {
  const upsertStmt = db.prepare(`
    INSERT INTO user_answers (session_id, question_id, selected_option_id, answered_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(session_id, question_id) DO UPDATE SET
      selected_option_id = excluded.selected_option_id,
      answered_at = excluded.answered_at
  `);

  const countAnsweredStmt = db.prepare(`
    SELECT COUNT(*) AS answered_count
    FROM user_answers
    WHERE session_id = ? AND selected_option_id IS NOT NULL
  `);

  const findSavedBySessionStmt = db.prepare(`
    SELECT ua.question_id, ua.selected_option_id, o.option_key
    FROM user_answers ua
    LEFT JOIN options o ON o.id = ua.selected_option_id
    WHERE ua.session_id = ?
  `);

  const sumScoresBySubjectStmt = db.prepare(`
    SELECT q.subject, COALESCE(SUM(o.score), 0) AS subtotal
    FROM user_answers ua
    JOIN session_questions sq
      ON sq.session_id = ua.session_id AND sq.question_id = ua.question_id
    JOIN questions q ON q.id = ua.question_id
    JOIN options o ON o.id = ua.selected_option_id AND o.question_id = ua.question_id
    WHERE ua.session_id = ?
    GROUP BY q.subject
  `);

  return {
    upsertAnswer(
      sessionId: string,
      questionId: number,
      selectedOptionId: number,
      answeredAt: string
    ): void {
      upsertStmt.run(sessionId, questionId, selectedOptionId, answeredAt);
    },

    countAnswered(sessionId: string): number {
      const row = countAnsweredStmt.get(sessionId) as { answered_count: number };
      return row.answered_count;
    },

    findSavedBySession(sessionId: string): SavedAnswerRecord[] {
      return findSavedBySessionStmt.all(sessionId) as SavedAnswerRecord[];
    },

    sumScoresBySubject(sessionId: string): SubjectScoreRow[] {
      return sumScoresBySubjectStmt.all(sessionId) as SubjectScoreRow[];
    },
  };
}
