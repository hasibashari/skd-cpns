import { useEffect, useMemo, useState } from 'react';
import type { SubjectCode } from '../../../shared/types/domain';
import type { PackageItem, TopicSummary } from '../../packages';

export type TopicCompletionFilter = 'all' | 'unfinished' | 'done';

export function usePracticeFilter(
  packages: PackageItem[],
  topics: TopicSummary[],
  completedTopics: Set<string>,
  completedSubjects: Set<SubjectCode>,
  initialSubject: 'ALL' | SubjectCode = 'ALL'
) {
  const [selectedSubject, setSelectedSubject] = useState<'ALL' | SubjectCode>(initialSubject);
  const [completionFilter, setCompletionFilter] = useState<TopicCompletionFilter>('all');

  useEffect(() => {
    setSelectedSubject(initialSubject);
  }, [initialSubject]);

  const practicePackages = useMemo(
    () =>
      packages.filter((p) => {
        if (p.mode !== 'PRACTICE') return false;
        if (selectedSubject !== 'ALL' && p.subject !== selectedSubject) return false;
        if (completionFilter === 'all') return true;
        const isDone = p.subject ? completedSubjects.has(p.subject) : false;
        return completionFilter === 'done' ? isDone : !isDone;
      }),
    [packages, selectedSubject, completionFilter, completedSubjects]
  );

  const filteredTopics = useMemo(
    () =>
      topics.filter((t) => {
        if (selectedSubject !== 'ALL' && t.subject !== selectedSubject) return false;
        if (completionFilter === 'all') return true;
        const key = `${t.subject}::${t.topic}`;
        const isDone = completedTopics.has(key);
        return completionFilter === 'done' ? isDone : !isDone;
      }),
    [topics, selectedSubject, completionFilter, completedTopics]
  );

  return {
    selectedSubject,
    setSelectedSubject,
    completionFilter,
    setCompletionFilter,
    practicePackages,
    filteredTopics,
  };
}
