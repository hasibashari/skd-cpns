import { useEffect, useMemo, useState } from 'react';
import type { SubjectCode } from '../../../shared/types/domain';
import type { PackageItem, TopicSummary } from '../../packages';

export function usePracticeFilter(
  packages: PackageItem[],
  topics: TopicSummary[],
  initialSubject: 'ALL' | SubjectCode = 'ALL'
) {
  const [selectedSubject, setSelectedSubject] = useState<'ALL' | SubjectCode>(initialSubject);
  const [selectedTopic, setSelectedTopic] = useState<string>('ALL');

  useEffect(() => {
    setSelectedSubject(initialSubject);
    setSelectedTopic('ALL');
  }, [initialSubject]);

  const practicePackages = useMemo(
    () =>
      packages.filter(
        (p) =>
          p.mode === 'PRACTICE' &&
          (selectedSubject === 'ALL' || p.subject === selectedSubject)
      ),
    [packages, selectedSubject]
  );

  const topicOptionsForDropdown = useMemo(
    () =>
      topics.filter(
        (t) => selectedSubject === 'ALL' || t.subject === selectedSubject
      ),
    [topics, selectedSubject]
  );

  const filteredTopics = useMemo(
    () =>
      topicOptionsForDropdown.filter(
        (t) => selectedTopic === 'ALL' || t.topic === selectedTopic
      ),
    [topicOptionsForDropdown, selectedTopic]
  );

  const handleSubjectChange = (next: 'ALL' | SubjectCode) => {
    setSelectedSubject(next);
    setSelectedTopic('ALL');
  };

  return {
    selectedSubject,
    selectedTopic,
    setSelectedTopic,
    handleSubjectChange,
    practicePackages,
    topicOptionsForDropdown,
    filteredTopics,
  };
}
