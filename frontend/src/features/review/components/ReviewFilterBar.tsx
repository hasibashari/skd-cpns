import { LayoutGrid } from 'lucide-react';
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
    <div className="sticky top-0 z-20 bg-canvas/95 backdrop-blur-xs py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
      {showTabs && (
        <div
          role="tablist"
          aria-label="Filter subtes pembahasan"
          className="grid grid-cols-3 sm:inline-flex items-center gap-1 rounded-lg border border-outline bg-surface p-1 w-full sm:w-auto"
        >
          {availableSubjects.map((subject) => {
            const active = subjectFilter === subject;
            return (
              <button
                key={subject}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onSubjectFilterChange(subject)}
                className={`min-h-[38px] rounded-md px-3 sm:px-4 py-1.5 text-[13px] leading-[18px] font-semibold whitespace-nowrap transition-colors duration-100 ease-out cursor-pointer inline-flex items-center justify-center ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-canvas'
                }`}
              >
                {subject}
              </button>
            );
          })}
        </div>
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
