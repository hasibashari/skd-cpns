import type { DatabasePool } from '../../infrastructure/database/connection.js';
import type { OptionKey, SubjectCode } from '../../shared/constants/policy.js';

export interface TopicCountRecord {
  subject: SubjectCode;
  topic: string;
  question_count: number;
}

export interface OptionValidationRecord {
  id: number;
  option_key: OptionKey;
}

export function createQuestionsRepository(db: DatabasePool) {
  return {
    async listPublishedTopicCounts(): Promise<TopicCountRecord[]> {
      const { rows } = await db.query<TopicCountRecord>(`
        SELECT subject, topic, COUNT(*)::int AS question_count
        FROM questions
        WHERE content_status = 'PUBLISHED'
        GROUP BY subject, topic
        ORDER BY
          CASE subject WHEN 'TWK' THEN 1 WHEN 'TIU' THEN 2 ELSE 3 END,
          MIN(id) ASC
      `);
      return rows;
    },

    async findPublishedQuestionIds(
      subject: SubjectCode,
      topicOrTopics: string | string[] | null
    ): Promise<number[]> {
      if (Array.isArray(topicOrTopics)) {
        const uniqueTopics = Array.from(
          new Set(topicOrTopics.map((t) => t.trim()).filter((t) => t.length > 0))
        );
        if (uniqueTopics.length === 0) {
          const { rows } = await db.query<{ id: number }>(
            `SELECT id FROM questions
             WHERE subject = $1 AND content_status = 'PUBLISHED'
             ORDER BY id ASC`,
            [subject]
          );
          return rows.map((r) => r.id);
        }
        if (uniqueTopics.length === 1) {
          const { rows } = await db.query<{ id: number }>(
            `SELECT id FROM questions
             WHERE subject = $1 AND topic = $2 AND content_status = 'PUBLISHED'
             ORDER BY id ASC`,
            [subject, uniqueTopics[0]]
          );
          return rows.map((r) => r.id);
        }
        const { rows } = await db.query<{ id: number }>(
          `SELECT id FROM questions
           WHERE subject = $1 AND topic = ANY($2::text[]) AND content_status = 'PUBLISHED'
           ORDER BY id ASC`,
          [subject, uniqueTopics]
        );
        return rows.map((r) => r.id);
      }

      if (topicOrTopics) {
        const { rows } = await db.query<{ id: number }>(
          `SELECT id FROM questions
           WHERE subject = $1 AND topic = $2 AND content_status = 'PUBLISHED'
           ORDER BY id ASC`,
          [subject, topicOrTopics]
        );
        return rows.map((r) => r.id);
      }

      const { rows } = await db.query<{ id: number }>(
        `SELECT id FROM questions
         WHERE subject = $1 AND content_status = 'PUBLISHED'
         ORDER BY id ASC`,
        [subject]
      );
      return rows.map((r) => r.id);
    },

    async findOptionForQuestion(
      optionId: number,
      questionId: number
    ): Promise<OptionValidationRecord | undefined> {
      const { rows } = await db.query<OptionValidationRecord>(
        `SELECT id, option_key FROM options WHERE id = $1 AND question_id = $2`,
        [optionId, questionId]
      );
      return rows[0];
    },
  };
}
