import { useEffect, useMemo, useState } from 'react';
import type { SubjectCode } from '../../../shared/types/domain';
import type { ReviewItem } from '../types/review.types';

export function useReviewFilter(items: ReviewItem[]) {
  const availableSubjects = useMemo(() => {
    const order: SubjectCode[] = [];
    const seen = new Set<SubjectCode>();

    for (const item of items) {
      if (!seen.has(item.subject)) {
        seen.add(item.subject);
        order.push(item.subject);
      }
    }

    return order;
  }, [items]);

  const [subjectFilter, setSubjectFilter] = useState<SubjectCode>(
    () => availableSubjects[0] ?? 'TWK'
  );

  useEffect(() => {
    if (availableSubjects.length > 0 && !availableSubjects.includes(subjectFilter)) {
      setSubjectFilter(availableSubjects[0]);
    }
  }, [availableSubjects, subjectFilter]);

  const filteredItems = useMemo(() => {
    if (availableSubjects.length <= 1) return items;
    return items.filter((item) => item.subject === subjectFilter);
  }, [items, availableSubjects.length, subjectFilter]);

  const resetFilters = () => {
    setSubjectFilter(availableSubjects[0] ?? 'TWK');
  };

  return {
    availableSubjects,
    subjectFilter,
    setSubjectFilter,
    filteredItems,
    resetFilters,
  };
}
