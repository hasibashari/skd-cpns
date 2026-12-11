import { BookOpen, LayoutGrid } from 'lucide-react';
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
  onOpenMobileNavigator: () => void;
}

export function ReviewFilterBar({
  filter,
  subjectFilter,
  counts,
  showSubjectSelect,
  filteredCount,
  onFilterChange,
  onSubjectFilterChange,
  onOpenMobileNavigator,
}: ReviewFilterBarProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-brand-600 shrink-0" aria-hidden="true" />
          <h2 className="text-xl font-bold text-ink-900">Pembahasan Soal</h2>
        </div>

        <button
          type="button"
          onClick={onOpenMobileNavigator}
          className="lg:hidden min-h-[40px] px-3.5 py-2 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-900 bg-surface border border-border hover:bg-canvas rounded-[10px] cursor-pointer whitespace-nowrap"
        >
          <LayoutGrid className="w-4 h-4 text-brand-600 shrink-0" aria-hidden="true" />
          <span>Daftar Nomor ({filteredCount})</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {/* Horizontal scrollable filter strip on mobile */}
        <div
          role="group"
          aria-label="Filter pembahasan soal"
          className="flex items-center gap-1.5 p-1 bg-surface border border-border rounded-xl overflow-x-auto no-scrollbar"
        >
          {(
            [
              { key: 'ALL', label: `Semua (${counts.ALL})` },
              { key: 'WRONG', label: `Salah (${counts.WRONG})` },
              { key: 'EMPTY', label: `Kosong (${counts.EMPTY})` },
              { key: 'TKP_LOW', label: `Poin TKP < 5 (${counts.TKP_LOW})` },
            ] as { key: ReviewFilter; label: string }[]
          ).map((btn) => {
            const active = filter === btn.key;
            return (
              <button
                key={btn.key}
                type="button"
                aria-pressed={active}
                onClick={() => onFilterChange(btn.key)}
                className={`min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-[10px] transition-colors whitespace-nowrap shrink-0 cursor-pointer font-mono tabular-nums ${
                  active
                    ? 'bg-brand-600 text-white'
                    : 'text-ink-600 hover:text-ink-900 hover:bg-canvas'
                }`}
              >
                {btn.label}
              </button>
            );
          })}
        </div>

        {showSubjectSelect && (
          <select
            aria-label="Filter subtes pembahasan"
            value={subjectFilter}
            onChange={(e) => onSubjectFilterChange(e.target.value as 'ALL' | SubjectCode)}
            className="min-h-[44px] px-3.5 py-2 text-sm bg-surface border border-border rounded-xl text-ink-900 self-start sm:self-auto"
          >
            <option value="ALL">Semua Subtes</option>
            <option value="TWK">TWK</option>
            <option value="TIU">TIU</option>
            <option value="TKP">TKP</option>
          </select>
        )}
      </div>
    </div>
  );
}
