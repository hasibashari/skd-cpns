import type Database from 'better-sqlite3';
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

export function createQuestionsRepository(db: Database.Database) {
  const listTopicsStmt = db.prepare(`
    SELECT subject, topic, COUNT(*) AS question_count
    FROM questions
    WHERE content_status = 'PUBLISHED'
    GROUP BY subject, topic
    ORDER BY
      CASE subject WHEN 'TWK' THEN 1 WHEN 'TIU' THEN 2 ELSE 3 END,
      MIN(id) ASC
  `);

  const findPublishedIdsBySubjectStmt = db.prepare(`
    SELECT id FROM questions
    WHERE subject = ? AND content_status = 'PUBLISHED'
    ORDER BY id ASC
  `);

  const findPublishedIdsBySubjectAndTopicStmt = db.prepare(`
    SELECT id FROM questions
    WHERE subject = ? AND topic = ? AND content_status = 'PUBLISHED'
    ORDER BY id ASC
  `);

  const findOptionByIdAndQuestionStmt = db.prepare(`
    SELECT id, option_key FROM options WHERE id = ? AND question_id = ?
  `);

  return {
    listPublishedTopicCounts(): TopicCountRecord[] {
      return listTopicsStmt.all() as TopicCountRecord[];
    },

    findPublishedQuestionIds(
      subject: SubjectCode,
      topicOrTopics: string | string[] | null
    ): number[] {
      if (Array.isArray(topicOrTopics)) {
        const uniqueTopics = Array.from(
          new Set(topicOrTopics.map((t) => t.trim()).filter((t) => t.length > 0))
        );
        if (uniqueTopics.length === 0) {
          const rows = findPublishedIdsBySubjectStmt.all(subject) as { id: number }[];
          return rows.map((r) => r.id);
        }
        if (uniqueTopics.length === 1) {
          const rows = findPublishedIdsBySubjectAndTopicStmt.all(subject, uniqueTopics[0]) as {
            id: number;
          }[];
          return rows.map((r) => r.id);
        }
        const placeholders = uniqueTopics.map(() => '?').join(', ');
        const rows = db
          .prepare(
            `SELECT id FROM questions
             WHERE subject = ? AND topic IN (${placeholders}) AND content_status = 'PUBLISHED'
             ORDER BY id ASC`
          )
          .all(subject, ...uniqueTopics) as { id: number }[];
        return rows.map((r) => r.id);
      }

      const rows = (
        topicOrTopics
          ? findPublishedIdsBySubjectAndTopicStmt.all(subject, topicOrTopics)
          : findPublishedIdsBySubjectStmt.all(subject)
      ) as { id: number }[];
      return rows.map((r) => r.id);
    },

    findOptionForQuestion(optionId: number, questionId: number): OptionValidationRecord | undefined {
      return findOptionByIdAndQuestionStmt.get(optionId, questionId) as
        | OptionValidationRecord
        | undefined;
    },
  };
}
