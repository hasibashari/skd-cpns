import type { DatabasePool, QueryExecutor } from '../../infrastructure/database/connection.js';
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

export function createSessionsRepository(db: DatabasePool) {
  return {
    db,

    async findById(
      sessionId: string,
      executor: QueryExecutor = db,
      forUpdate = false
    ): Promise<SessionRecord | undefined> {
      const suffix = forUpdate ? ' FOR UPDATE' : '';
      const { rows } = await executor.query<SessionRecord>(
        `SELECT * FROM exam_sessions WHERE id = $1${suffix}`,
        [sessionId]
      );
      return rows[0];
    },

    async createSessionWithSnapshot(input: {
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
    }): Promise<void> {
      await db.withTransaction(async (client) => {
        await client.query(
          `INSERT INTO exam_sessions (
            id, user_id, guest_token_hash, package_id, title, mode,
            subject_filter, topic_filter, status, started_at, expires_at, policy_version
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'IN_PROGRESS', $9, $10, $11)`,
          [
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
            input.policyVersion,
          ]
        );

        if (input.questionIds.length > 0) {
          const questionNumbers = input.questionIds.map((_, idx) => idx + 1);
          await client.query(
            `INSERT INTO session_questions (session_id, question_id, question_number)
             SELECT $1, q_id, q_num
             FROM UNNEST($2::int[], $3::int[]) AS t(q_id, q_num)`,
            [input.id, input.questionIds, questionNumbers]
          );
        }
      });
    },

    async hasQuestion(sessionId: string, questionId: number): Promise<boolean> {
      const { rows } = await db.query(
        `SELECT 1 FROM session_questions WHERE session_id = $1 AND question_id = $2`,
        [sessionId, questionId]
      );
      return rows.length > 0;
    },

    async findActiveQuestions(sessionId: string): Promise<ActiveSessionQuestionRecord[]> {
      // Strictly excludes score, is_correct, and explanation columns for active sessions
      const { rows } = await db.query<ActiveSessionQuestionRecord>(
        `SELECT
          sq.question_number,
          q.id,
          q.subject,
          q.topic,
          q.content,
          q.asset_path
        FROM session_questions sq
        JOIN questions q ON q.id = sq.question_id
        WHERE sq.session_id = $1
        ORDER BY sq.question_number ASC`,
        [sessionId]
      );
      return rows;
    },

    async findActiveOptions(sessionId: string): Promise<ActiveSessionOptionRecord[]> {
      // Strictly excludes score column for active sessions
      const { rows } = await db.query<ActiveSessionOptionRecord>(
        `SELECT
          o.id,
          o.question_id,
          o.option_key,
          o.content
        FROM options o
        JOIN session_questions sq ON sq.question_id = o.question_id
        WHERE sq.session_id = $1
        ORDER BY o.option_key ASC`,
        [sessionId]
      );
      return rows;
    },

    async findByUserId(userId: number): Promise<SessionRecord[]> {
      const { rows } = await db.query<SessionRecord>(
        `SELECT * FROM exam_sessions
         WHERE user_id = $1
         ORDER BY COALESCE(finished_at, started_at) DESC`,
        [userId]
      );
      return rows;
    },

    async findByGuestTokenHash(guestTokenHash: string): Promise<SessionRecord[]> {
      const { rows } = await db.query<SessionRecord>(
        `SELECT * FROM exam_sessions
         WHERE user_id IS NULL AND guest_token_hash = $1
         ORDER BY COALESCE(finished_at, started_at) DESC`,
        [guestTokenHash]
      );
      return rows;
    },

    async getQuestionDistribution(
      sessionId: string,
      executor: QueryExecutor = db
    ): Promise<{
      totalQuestions: number;
      distribution: Record<SubjectCode, number>;
    }> {
      const { rows } = await executor.query<{
        total_questions: number;
        twk: number;
        tiu: number;
        tkp: number;
      }>(
        `SELECT
          COUNT(*)::int AS total_questions,
          COUNT(*) FILTER (WHERE q.subject = 'TWK')::int AS twk,
          COUNT(*) FILTER (WHERE q.subject = 'TIU')::int AS tiu,
          COUNT(*) FILTER (WHERE q.subject = 'TKP')::int AS tkp
         FROM session_questions sq
         JOIN questions q ON q.id = sq.question_id
         WHERE sq.session_id = $1`,
        [sessionId]
      );

      const row = rows[0];
      return {
        totalQuestions: row?.total_questions ?? 0,
        distribution: {
          TWK: row?.twk ?? 0,
          TIU: row?.tiu ?? 0,
          TKP: row?.tkp ?? 0,
        },
      };
    },

    async getQuestionDistributionsBatch(
      sessionIds: string[]
    ): Promise<Map<string, { totalQuestions: number; distribution: Record<SubjectCode, number> }>> {
      const map = new Map<
        string,
        { totalQuestions: number; distribution: Record<SubjectCode, number> }
      >();
      if (sessionIds.length === 0) return map;

      const { rows } = await db.query<{
        session_id: string;
        total_questions: number;
        twk: number;
        tiu: number;
        tkp: number;
      }>(
        `SELECT
          sq.session_id,
          COUNT(*)::int AS total_questions,
          COUNT(*) FILTER (WHERE q.subject = 'TWK')::int AS twk,
          COUNT(*) FILTER (WHERE q.subject = 'TIU')::int AS tiu,
          COUNT(*) FILTER (WHERE q.subject = 'TKP')::int AS tkp
         FROM session_questions sq
         JOIN questions q ON q.id = sq.question_id
         WHERE sq.session_id = ANY($1::text[])
         GROUP BY sq.session_id`,
        [sessionIds]
      );

      for (const r of rows) {
        map.set(r.session_id, {
          totalQuestions: r.total_questions,
          distribution: { TWK: r.twk, TIU: r.tiu, TKP: r.tkp },
        });
      }
      return map;
    },

    async markFinished(
      input: {
        sessionId: string;
        finishedAt: string;
        scoreTwk: number;
        scoreTiu: number;
        scoreTkp: number;
        totalScore: number;
        isPassed: number | null;
      },
      executor: QueryExecutor = db
    ): Promise<void> {
      await executor.query(
        `UPDATE exam_sessions
         SET status = 'FINISHED',
             finished_at = $1,
             score_twk = $2,
             score_tiu = $3,
             score_tkp = $4,
             total_score = $5,
             is_passed = $6
         WHERE id = $7 AND status = 'IN_PROGRESS'`,
        [
          input.finishedAt,
          input.scoreTwk,
          input.scoreTiu,
          input.scoreTkp,
          input.totalScore,
          input.isPassed,
          input.sessionId,
        ]
      );
    },

    async deleteById(sessionId: string): Promise<boolean> {
      const res = await db.query(`DELETE FROM exam_sessions WHERE id = $1`, [sessionId]);
      return (res.rowCount ?? 0) > 0;
    },

    async deleteAllByUserId(userId: number): Promise<number> {
      const res = await db.query(`DELETE FROM exam_sessions WHERE user_id = $1`, [userId]);
      return res.rowCount ?? 0;
    },

    async deleteAllByGuestTokenHash(guestTokenHash: string): Promise<number> {
      const res = await db.query(
        `DELETE FROM exam_sessions WHERE user_id IS NULL AND guest_token_hash = $1`,
        [guestTokenHash]
      );
      return res.rowCount ?? 0;
    },
  };
}
