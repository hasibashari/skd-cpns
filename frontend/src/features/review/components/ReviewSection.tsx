import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { BottomSheet } from '../../../shared/components/BottomSheet';
import { Button } from '../../../shared/components/Button';
import { EmptyState } from '../../../shared/components/EmptyState';
import { useReviewFilter } from '../hooks/useReviewFilter';
import type { ReviewItem } from '../types/review.types';
import { ReviewFilterBar } from './ReviewFilterBar';
import { ReviewQuestionCard } from './ReviewQuestionCard';

interface ReviewSectionProps {
  items: ReviewItem[];
  showSubjectSelect: boolean;
}

function ReviewNumberGrid({
  items,
  onJump,
}: {
  items: ReviewItem[];
  onJump: (num: number) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-5 gap-2 max-h-[55vh] overflow-y-auto pr-0.5">
        {items.map((item) => {
          const isTkp = item.subject === 'TKP';
          const toneClass = item.isUnanswered
            ? 'border-outline bg-surface text-on-surface-variant hover:border-primary'
            : item.earnedScore === item.maxScore
              ? 'border-success bg-success-tint text-on-success-tint'
              : isTkp
                ? 'border-warning bg-warning-tint text-on-warning-tint'
                : 'border-error bg-error-tint text-on-error-tint';

          const statusDesc = item.isUnanswered
            ? 'kosong'
            : item.earnedScore === item.maxScore
              ? 'benar'
              : isTkp
                ? `poin ${item.earnedScore}`
                : 'salah';

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onJump(item.number)}
              aria-label={`Ke pembahasan soal nomor ${item.number}, ${statusDesc}`}
              className={`h-10 rounded-lg border font-mono text-[12px] font-medium tabular-nums flex items-center justify-center transition-colors duration-100 ease-out cursor-pointer ${toneClass}`}
            >
              {item.number}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-outline">
        <div className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block w-3 h-3 rounded-[4px] bg-success-tint border border-success"
          />
          <span className="text-[12px] font-medium text-on-surface-variant">Benar</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block w-3 h-3 rounded-[4px] bg-warning-tint border border-warning"
          />
          <span className="text-[12px] font-medium text-on-surface-variant">TKP &lt; 5</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block w-3 h-3 rounded-[4px] bg-error-tint border border-error"
          />
          <span className="text-[12px] font-medium text-on-surface-variant">Salah</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block w-3 h-3 rounded-[4px] bg-surface border border-outline"
          />
          <span className="text-[12px] font-medium text-on-surface-variant">Kosong</span>
        </div>
      </div>
    </div>
  );
}

export function ReviewSection({ items, showSubjectSelect }: ReviewSectionProps) {
  const {
    availableSubjects,
    subjectFilter,
    setSubjectFilter,
    filteredItems,
    resetFilters,
  } = useReviewFilter(items);

  const [navOpen, setNavOpen] = useState(false);

  const jumpToQuestion = (questionNumber: number) => {
    setNavOpen(false);
    const el = document.getElementById(`review-soal-${questionNumber}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section aria-label="Pembahasan soal" className="flex flex-col gap-3 sm:gap-4">
      <ReviewFilterBar
        availableSubjects={availableSubjects}
        subjectFilter={subjectFilter}
        showSubjectSelect={showSubjectSelect}
        filteredCount={filteredItems.length}
        onSubjectFilterChange={setSubjectFilter}
        onOpenNavigator={() => setNavOpen(true)}
      />

      {filteredItems.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-5 h-5" />}
          title="Tidak ada soal yang cocok"
          description="Tidak ada soal pada sesi ini yang sesuai dengan filter yang dipilih."
          action={
            <Button variant="secondary" size="md" onClick={resetFilters}>
              Tampilkan Semua Soal
            </Button>
          }
        />
      ) : (
        <div className="flex flex-col gap-3 sm:gap-4">
          {filteredItems.map((item) => (
            <ReviewQuestionCard key={item.id} item={item} />
          ))}
        </div>
      )}

      <BottomSheet
        open={navOpen}
        title="Daftar Nomor Pembahasan"
        subtitle={`${filteredItems.length} soal ditampilkan`}
        onClose={() => setNavOpen(false)}
      >
        <ReviewNumberGrid items={filteredItems} onJump={jumpToQuestion} />
      </BottomSheet>
    </section>
  );
}
