import { LayoutGrid } from 'lucide-react';
import type { SubjectCode } from '../../../shared/types/domain';
import type { ReviewFilter } from '../types/review.types';

interface ReviewFilterBarProps {
  filter: ReviewFilter;
  subjectFilter: 'ALL' | SubjectCode;
  counts: Record<ReviewFilter, number>;
  showSubjectSelect: boolean;
  filteredCount: number;
  onFilterChange: (next: ReviewFilter) => void;
  onSubjectFilterChange: (next: 'ALL' | SubjectCode) => void;
  onOpenNavigator: () => void;
}

export function ReviewFilterBar({
  filter,
  subjectFilter,
  counts,
  showSubjectSelect,
  filteredCount,
  onFilterChange,
  onSubjectFilterChange,
  onOpenNavigator,
}: ReviewFilterBarProps) {
  const tabs: Array<{ key: ReviewFilter; label: string }> = [
    { key: 'ALL', label: 'Semua' },
    { key: 'WRONG', label: 'Salah' },
    { key: 'CORRECT', label: 'Benar' },
  ];

  if (counts.EMPTY > 0) {
    tabs.push({ key: 'EMPTY', label: `Kosong (${counts.EMPTY})` });
  }
  if (counts.TKP_LOW > 0) {
    tabs.push({ key: 'TKP_LOW', label: `TKP < 5 (${counts.TKP_LOW})` });
  }

  return (
    <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3">
      {/* Segmented Filter Tabs (wraps cleanly on mobile so every filter stays visible) */}
      <div
        role="tablist"
        aria-label="Filter pembahasan"
        className="flex flex-wrap items-center gap-1 rounded-lg border border-outline bg-surface p-1 w-full sm:w-auto"
      >
        {tabs.map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => onFilterChange(tab.key)}
              className={`min-h-[38px] rounded-md px-3 sm:px-3.5 py-1.5 text-[13px] leading-[18px] font-semibold whitespace-nowrap transition-colors duration-100 ease-out cursor-pointer ${
                active
                  ? 'bg-primary text-on-primary'
                  : 'text-on-surface-variant hover:text-on-surface hover:bg-canvas'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Right controls: optional subject filter + quick number jumper */}
      {(showSubjectSelect || filteredCount > 5) && (
        <div className="flex flex-wrap items-center gap-2">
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
      )}
    </div>
  );
}
