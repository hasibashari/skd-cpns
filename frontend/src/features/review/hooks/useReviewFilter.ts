import { useMemo, useState } from 'react';
import type { SubjectCode } from '../../../shared/types/domain';
import type { ReviewItem } from '../types/review.types';

export function useReviewFilter(items: ReviewItem[]) {
  const [subjectFilter, setSubjectFilter] = useState<'ALL' | SubjectCode>('ALL');

  const filteredItems = useMemo(
    () =>
      subjectFilter === 'ALL'
        ? items
        : items.filter((item) => item.subject === subjectFilter),
    [items, subjectFilter]
  );

  const resetFilters = () => {
    setSubjectFilter('ALL');
  };

  return {
    subjectFilter,
    setSubjectFilter,
    filteredItems,
    resetFilters,
  };
}
