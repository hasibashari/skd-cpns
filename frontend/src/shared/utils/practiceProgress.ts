import type { PolicyConfig, SessionSummary, SubjectCode } from '../types/domain';

export interface TopicLike {
  subject: SubjectCode;
  topic: string;
  questionCount: number;
}

const DEFAULT_OFFICIAL_MAX: Record<SubjectCode, number> = {
  TWK: 30,
  TIU: 35,
  TKP: 45,
};

export interface PracticeProgressSummary {
  /** Topics practiced per subject (for Dashboard and QuickPracticeModal) */
  bySubject: Record<SubjectCode, Set<string>>;
  /** Composite keys `${subject}::${topic}` for PracticePage filtering and indicators */
  completedTopicKeys: Set<string>;
  /** Subjects with at least one finished full-subtest practice session */
  completedSubjects: Set<SubjectCode>;
}

/**
 * Shared parser for finished PRACTICE sessions so DashboardPage and PracticePage
 * stay 100% consistent — including multi-topic sessions stored as comma-separated
 * `topicFilter` values and full-subtest sessions with null `topicFilter`.
 */
export function computePracticeProgress(
  sessions: SessionSummary[],
  topics: TopicLike[],
  policy: PolicyConfig | null
): PracticeProgressSummary {
  const bySubject: Record<SubjectCode, Set<string>> = {
    TWK: new Set<string>(),
    TIU: new Set<string>(),
    TKP: new Set<string>(),
  };
  const completedTopicKeys = new Set<string>();
  const completedSubjects = new Set<SubjectCode>();

  const stockCountBySubject: Record<SubjectCode, number> = { TWK: 0, TIU: 0, TKP: 0 };
  for (const item of topics) {
    stockCountBySubject[item.subject] += item.questionCount;
  }

  for (const session of sessions) {
    if (session.status !== 'FINISHED' || session.mode !== 'PRACTICE' || !session.subjectFilter) {
      continue;
    }

    const subject = session.subjectFilter;

    if (session.topicFilter && session.topicFilter.trim().length > 0) {
      for (const rawTopic of session.topicFilter.split(',')) {
        const trimmed = rawTopic.trim();
        if (!trimmed) continue;
        bySubject[subject].add(trimmed);
        completedTopicKeys.add(`${subject}::${trimmed}`);
      }
    } else {
      completedSubjects.add(subject);
      const subjectMax = Math.min(
        policy?.simulation.distribution[subject] ?? DEFAULT_OFFICIAL_MAX[subject],
        stockCountBySubject[subject]
      );
      if (subjectMax > 0 && session.totalQuestions >= subjectMax) {
        for (const t of topics) {
          if (t.subject === subject) {
            bySubject[subject].add(t.topic);
            completedTopicKeys.add(`${subject}::${t.topic}`);
          }
        }
      }
    }
  }

  return { bySubject, completedTopicKeys, completedSubjects };
}

/**
 * Standardized ordering options and default value shared by QuickPracticeModal
 * and PreExamModal so both practice flows stay predictable.
 */
export const DEFAULT_PRACTICE_SHUFFLE = false;

export const PRACTICE_ORDER_OPTIONS = [
  { value: false, label: 'Urut', desc: 'Sesuai urutan bank soal' },
  { value: true, label: 'Acak', desc: 'Diacak otomatis tiap sesi' },
] as const;
