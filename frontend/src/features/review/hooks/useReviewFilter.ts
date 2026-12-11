import { useMemo, useState } from 'react';
import type { SubjectCode } from '../../../shared/types/domain';
import type { ReviewFilter, ReviewItem } from '../types/review.types';

function isCorrectItem(item: ReviewItem): boolean {
  return !item.isUnanswered && item.earnedScore === item.maxScore;
}

export function useReviewFilter(items: ReviewItem[]) {
  const [filter, setFilter] = useState<ReviewFilter>('ALL');
  const [subjectFilter, setSubjectFilter] = useState<'ALL' | SubjectCode>('ALL');

  const counts = useMemo(
    () => ({
      ALL: items.length,
      WRONG: items.filter((i) => i.isWrong).length,
      CORRECT: items.filter(isCorrectItem).length,
      EMPTY: items.filter((i) => i.isUnanswered).length,
      TKP_LOW: items.filter((i) => i.isLowTkp).length,
    }),
    [items]
  );

  const filteredItems = useMemo(
    () =>
      items.filter((item) => {
        if (subjectFilter !== 'ALL' && item.subject !== subjectFilter) return false;
        if (filter === 'WRONG') return item.isWrong;
        if (filter === 'CORRECT') return isCorrectItem(item);
        if (filter === 'EMPTY') return item.isUnanswered;
        if (filter === 'TKP_LOW') return item.isLowTkp;
        return true;
      }),
    [items, filter, subjectFilter]
  );

  const resetFilters = () => {
    setFilter('ALL');
    setSubjectFilter('ALL');
  };

  return {
    filter,
    setFilter,
    subjectFilter,
    setSubjectFilter,
    counts,
    filteredItems,
    resetFilters,
  };
}
