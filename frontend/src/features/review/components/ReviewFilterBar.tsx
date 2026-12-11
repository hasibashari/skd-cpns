import { LayoutGrid } from 'lucide-react';
import type { SubjectCode } from '../../../shared/types/domain';

interface ReviewFilterBarProps {
  subjectFilter: 'ALL' | SubjectCode;
  showSubjectSelect: boolean;
  filteredCount: number;
  onSubjectFilterChange: (next: 'ALL' | SubjectCode) => void;
  onOpenNavigator: () => void;
}

export function ReviewFilterBar({
  subjectFilter,
  showSubjectSelect,
  filteredCount,
  onSubjectFilterChange,
  onOpenNavigator,
}: ReviewFilterBarProps) {
  if (!showSubjectSelect && filteredCount <= 5) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      {showSubjectSelect && (
        <select
          aria-label="Filter subtes pembahasan"
          value={subjectFilter}
          onChange={(e) => onSubjectFilterChange(e.target.value as 'ALL' | SubjectCode)}
          className="min-h-[40px] rounded-lg border border-outline bg-surface text-on-surface text-[13px] leading-[18px] font-medium py-2 pl-3 pr-8 focus:border-primary focus:outline-none cursor-pointer"
        >
          <option value="ALL">Semua Subtes</option>
          <option value="TWK">TWK</option>
          <option value="TIU">TIU</option>
          <option value="TKP">TKP</option>
        </select>
      )}

      {filteredCount > 5 && (
        <button
          type="button"
          onClick={onOpenNavigator}
          className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-outline bg-surface text-on-surface px-3 py-2 text-[13px] leading-[18px] font-medium hover:bg-canvas transition-colors duration-100 ease-out cursor-pointer whitespace-nowrap"
        >
          <LayoutGrid className="w-3.5 h-3.5 text-on-surface-variant shrink-0" aria-hidden="true" />
          <span>Daftar ({filteredCount})</span>
        </button>
      )}
    </div>
  );
}
