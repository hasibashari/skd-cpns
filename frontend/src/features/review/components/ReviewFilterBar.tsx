import { LayoutGrid } from 'lucide-react';
import { SegmentedTabs } from '../../../shared/components/SegmentedTabs';
import type { SubjectCode } from '../../../shared/types/domain';

interface ReviewFilterBarProps {
  availableSubjects: SubjectCode[];
  subjectFilter: SubjectCode;
  showSubjectSelect: boolean;
  filteredCount: number;
  onSubjectFilterChange: (next: SubjectCode) => void;
  onOpenNavigator: () => void;
}

export function ReviewFilterBar({
  availableSubjects,
  subjectFilter,
  showSubjectSelect,
  filteredCount,
  onSubjectFilterChange,
  onOpenNavigator,
}: ReviewFilterBarProps) {
  const showTabs = showSubjectSelect && availableSubjects.length > 1;
  const showNavigator = filteredCount > 5;

  if (!showTabs && !showNavigator) {
    return null;
  }

  return (
    <div className="sticky top-0 z-20 bg-canvas/95 backdrop-blur-xs py-2.5 border-b border-outline/60 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
      {showTabs && (
        <SegmentedTabs
          tabs={availableSubjects.map((s) => ({ id: s, label: s }))}
          value={subjectFilter}
          onChange={onSubjectFilterChange}
          ariaLabel="Filter subtes pembahasan"
          tone="primary"
          fullWidth
          className="w-full sm:w-auto sm:inline-flex"
        />
      )}

      {showNavigator && (
        <div className="flex justify-end sm:ml-auto">
          <button
            type="button"
            onClick={onOpenNavigator}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-outline bg-surface text-on-surface px-3 py-2 text-[13px] leading-[18px] font-medium hover:bg-canvas transition-colors duration-100 ease-out cursor-pointer whitespace-nowrap"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-on-surface-variant shrink-0" aria-hidden="true" />
            <span>Daftar ({filteredCount})</span>
          </button>
        </div>
      )}
    </div>
  );
}
