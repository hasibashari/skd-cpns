import type Database from 'better-sqlite3';
import type { OptionKey, PackageMode, SubjectCode } from '../../shared/constants/policy.js';

export interface SessionRecord {
  id: string;
  user_id: number | null;
  guest_token_hash: string | null;
  package_id: number | null;
  title: string;
  mode: PackageMode;
  subject_filter: SubjectCode | null;
  topic_filter: string | null;
  status: 'IN_PROGRESS' | 'FINISHED';
  started_at: string;
  expires_at: string | null;
  finished_at: string | null;
  score_twk: number;
  score_tiu: number;
  score_tkp: number;
  total_score: number;
  is_passed: number | null;
  policy_version: string;
}

export interface ActiveSessionQuestionRecord {
  question_number: number;
  id: number;
  subject: SubjectCode;
  topic: string;
  content: string;
  asset_path: string | null;
}

export interface ActiveSessionOptionRecord {
  id: number;
  question_id: number;
  option_key: OptionKey;
  content: string;
}

export function createSessionsRepository(db: Database.Database) {
  const findByIdStmt = db.prepare(`SELECT * FROM exam_sessions WHERE id = ?`);

  const insertSessionStmt = db.prepare(`
    INSERT INTO exam_sessions (
      id, user_id, guest_token_hash, package_id, title, mode,
      subject_filter, topic_filter, status, started_at, expires_at, policy_version
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'IN_PROGRESS', ?, ?, ?)
  `);

  const insertSessionQuestionStmt = db.prepare(`
    INSERT INTO session_questions (session_id, question_id, question_number)
    VALUES (?, ?, ?)
  `);

  const checkQuestionInSessionStmt = db.prepare(
    `SELECT 1 FROM session_questions WHERE session_id = ? AND question_id = ?`
  );

  // Strictly excludes score, is_correct, and explanation columns for active sessions
  const findActiveQuestionsStmt = db.prepare(`
    SELECT
      sq.question_number,
      q.id,
      q.subject,
      q.topic,
      q.content,
      q.asset_path
    FROM session_questions sq
    JOIN questions q ON q.id = sq.question_id
    WHERE sq.session_id = ?
    ORDER BY sq.question_number ASC
  `);

  // Strictly excludes score column for active sessions
  const findActiveOptionsStmt = db.prepare(`
    SELECT
      o.id,
      o.question_id,
      o.option_key,
      o.content
    FROM options o
    JOIN session_questions sq ON sq.question_id = o.question_id
    WHERE sq.session_id = ?
    ORDER BY o.option_key ASC
  `);

  const findByUserStmt = db.prepare(`
    SELECT * FROM exam_sessions
    WHERE user_id = ?
    ORDER BY COALESCE(finished_at, started_at) DESC
  `);

  const findByGuestStmt = db.prepare(`
    SELECT * FROM exam_sessions
    WHERE user_id IS NULL AND guest_token_hash = ?
    ORDER BY COALESCE(finished_at, started_at) DESC
  `);

  const countQuestionsStmt = db.prepare(
    `SELECT COUNT(*) AS total_questions FROM session_questions WHERE session_id = ?`
  );

  const countBySubjectStmt = db.prepare(`
    SELECT q.subject, COUNT(*) AS cnt
    FROM session_questions sq
    JOIN questions q ON q.id = sq.question_id
    WHERE sq.session_id = ?
    GROUP BY q.subject
  `);

  const markFinishedStmt = db.prepare(`
    UPDATE exam_sessions
    SET status = 'FINISHED',
        finished_at = ?,
        score_twk = ?,
        score_tiu = ?,
        score_tkp = ?,
        total_score = ?,
        is_passed = ?
    WHERE id = ? AND status = 'IN_PROGRESS'
  `);

  return {
    db,

    findById(sessionId: string): SessionRecord | undefined {
      return findByIdStmt.get(sessionId) as SessionRecord | undefined;
    },

    createSessionWithSnapshot(input: {
      id: string;
      userId: number | null;
      guestTokenHash: string | null;
      packageId: number | null;
      title: string;
      mode: PackageMode;
      subjectFilter: SubjectCode | null;
      topicFilter: string | null;
      startedAt: string;
      expiresAt: string | null;
      policyVersion: string;
      questionIds: number[];
    }): void {
      const tx = db.transaction(() => {
        insertSessionStmt.run(
          input.id,
          input.userId,
          input.guestTokenHash,
          input.packageId,
          input.title,
          input.mode,
          input.subjectFilter,
          input.topicFilter,
          input.startedAt,
          input.expiresAt,
          input.policyVersion
        );
        input.questionIds.forEach((qId, idx) => {
          insertSessionQuestionStmt.run(input.id, qId, idx + 1);
        });
      });
      tx();
    },

    hasQuestion(sessionId: string, questionId: number): boolean {
      return Boolean(checkQuestionInSessionStmt.get(sessionId, questionId));
    },

    findActiveQuestions(sessionId: string): ActiveSessionQuestionRecord[] {
      return findActiveQuestionsStmt.all(sessionId) as ActiveSessionQuestionRecord[];
    },

    findActiveOptions(sessionId: string): ActiveSessionOptionRecord[] {
      return findActiveOptionsStmt.all(sessionId) as ActiveSessionOptionRecord[];
    },

    findByUserId(userId: number): SessionRecord[] {
      return findByUserStmt.all(userId) as SessionRecord[];
    },

    findByGuestTokenHash(guestTokenHash: string): SessionRecord[] {
      return findByGuestStmt.all(guestTokenHash) as SessionRecord[];
    },

    getQuestionDistribution(sessionId: string): {
      totalQuestions: number;
      distribution: Record<SubjectCode, number>;
    } {
      const totalRow = countQuestionsStmt.get(sessionId) as { total_questions: number };
      const subjectRows = countBySubjectStmt.all(sessionId) as {
        subject: SubjectCode;
        cnt: number;
      }[];
      const distribution: Record<SubjectCode, number> = { TWK: 0, TIU: 0, TKP: 0 };
      for (const r of subjectRows) {
        distribution[r.subject] = r.cnt;
      }
      return { totalQuestions: totalRow.total_questions, distribution };
    },

    markFinished(input: {
      sessionId: string;
      finishedAt: string;
      scoreTwk: number;
      scoreTiu: number;
      scoreTkp: number;
      totalScore: number;
      isPassed: number | null;
    }): void {
      markFinishedStmt.run(
        input.finishedAt,
        input.scoreTwk,
        input.scoreTiu,
        input.scoreTkp,
        input.totalScore,
        input.isPassed,
        input.sessionId
      );
    },
  };
}
