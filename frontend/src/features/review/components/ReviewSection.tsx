import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { BottomSheet } from '../../../shared/components/BottomSheet';
import { Button } from '../../../shared/components/Button';
import { EmptyState } from '../../../shared/components/EmptyState';
import type { ReviewItem } from '../types/review.types';
import { useReviewFilter } from '../hooks/useReviewFilter';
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
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-ink-600">
        <span className="font-bold text-sm text-ink-900">Navigasi Nomor Pembahasan</span>
        <span className="font-mono tabular-nums">{items.length} soal</span>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-ink-600 pb-3 border-b border-border">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="w-3 h-3 rounded bg-success-soft border border-success/40 inline-block"
            aria-hidden="true"
          />
          Skor 5
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="w-3 h-3 rounded bg-warning-soft border border-warning/40 inline-block"
            aria-hidden="true"
          />
          TKP &lt; 5
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="w-3 h-3 rounded bg-danger-soft border border-danger/40 inline-block"
            aria-hidden="true"
          />
          Salah/Kosong
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2 max-h-[52vh] lg:max-h-[calc(100vh-280px)] overflow-y-auto pr-1 py-1">
        {items.map((item) => {
          const isTkp = item.subject === 'TKP';
          const toneClass = item.isUnanswered
            ? 'bg-canvas text-ink-600 border-border hover:bg-border/40'
            : item.earnedScore === 5
            ? 'bg-success-soft text-success border-success/35 hover:bg-emerald-200/70'
            : isTkp
            ? 'bg-warning-soft text-warning border-warning/35 hover:bg-amber-200/70'
            : 'bg-danger-soft text-danger border-danger/35 hover:bg-red-200/70';

          const statusDesc = item.isUnanswered
            ? 'kosong'
            : item.earnedScore === 5
            ? 'skor maksimal 5'
            : isTkp
            ? `poin ${item.earnedScore}`
            : 'salah';

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onJump(item.number)}
              aria-label={`Ke pembahasan soal nomor ${item.number}, ${statusDesc}`}
              className={`min-h-[42px] min-w-[42px] rounded-[10px] border text-xs font-mono tabular-nums font-bold flex flex-col items-center justify-center leading-tight cursor-pointer transition-colors ${toneClass}`}
            >
              <span>{item.number}</span>
              <span className="text-[10px] font-semibold">
                {item.isUnanswered ? '—' : item.earnedScore}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ReviewSection({ items, showSubjectSelect }: ReviewSectionProps) {
  const {
    filter,
    setFilter,
    subjectFilter,
    setSubjectFilter,
    counts,
    filteredItems,
    resetFilters,
  } = useReviewFilter(items);

  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const jumpToQuestion = (questionNumber: number) => {
    setMobileNavOpen(false);
    const el = document.getElementById(`review-soal-${questionNumber}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="space-y-5">
      <ReviewFilterBar
        filter={filter}
        subjectFilter={subjectFilter}
        counts={counts}
        showSubjectSelect={showSubjectSelect}
        filteredCount={filteredItems.length}
        onFilterChange={setFilter}
        onSubjectFilterChange={setSubjectFilter}
        onOpenMobileNavigator={() => setMobileNavOpen(true)}
      />

      {filteredItems.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-6 h-6" />}
          title="Tidak ada soal yang cocok"
          description="Tidak ada soal pada sesi ini yang sesuai dengan kombinasi filter yang dipilih."
          action={
            <Button variant="secondary" size="md" onClick={resetFilters}>
              Tampilkan Semua Soal
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-5">
            {filteredItems.map((item) => (
              <ReviewQuestionCard key={item.id} item={item} />
            ))}
          </div>

          <aside
            aria-label="Navigasi nomor pembahasan"
            className="hidden lg:block lg:col-span-4 bg-surface border border-border rounded-2xl p-5 sticky top-20"
          >
            <ReviewNumberGrid items={filteredItems} onJump={jumpToQuestion} />
          </aside>
        </div>
      )}

      <BottomSheet
        open={mobileNavOpen}
        title="Navigasi Nomor Pembahasan"
        subtitle={`${filteredItems.length} soal ditampilkan`}
        onClose={() => setMobileNavOpen(false)}
      >
        <ReviewNumberGrid items={filteredItems} onJump={jumpToQuestion} />
      </BottomSheet>
    </section>
  );
}
