import type { OptionKey } from '../../../shared/types/domain';
import type { ActiveQuestion } from '../types/exam.types';

interface NavigationGridProps {
  questions: ActiveQuestion[];
  answers: Record<number, { selectedOptionId: number | null; optionKey: OptionKey | null }>;
  flaggedIds: Record<number, boolean>;
  currentIndex: number;
  answeredCount: number;
  flaggedCount: number;
  unansweredCount: number;
  onSelectQuestion: (index: number) => void;
}

export function NavigationGrid({
  questions,
  answers,
  flaggedIds,
  currentIndex,
  answeredCount,
  flaggedCount,
  unansweredCount,
  onSelectQuestion,
}: NavigationGridProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-ink-600">
        <span className="font-bold text-ink-900 text-sm">Navigasi Nomor Soal</span>
        <span className="font-mono tabular-nums font-semibold text-ink-900">
          {answeredCount}/{questions.length}
        </span>
      </div>

      {/* Calm dual-coded CAT legend: neutral unanswered, emerald answered, amber ragu-ragu, blue active */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-ink-600 pb-3 border-b border-border">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="w-3.5 h-3.5 rounded bg-success-soft border border-success/45 inline-block shrink-0"
            aria-hidden="true"
          />
          Dijawab ({answeredCount})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="w-3.5 h-3.5 rounded bg-canvas border border-border inline-block shrink-0"
            aria-hidden="true"
          />
          Belum ({unansweredCount})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="w-3.5 h-3.5 rounded bg-warning-soft border border-warning/50 inline-block shrink-0"
            aria-hidden="true"
          />
          Ragu-ragu ({flaggedCount})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="w-3.5 h-3.5 rounded bg-surface ring-2 ring-brand-600 inline-block shrink-0"
            aria-hidden="true"
          />
          Soal aktif
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2 max-h-[55vh] lg:max-h-[calc(100vh-290px)] overflow-y-auto pr-1 py-1">
        {questions.map((q, idx) => {
          const savedAns = answers[q.id];
          const isAnswered = Boolean(savedAns?.selectedOptionId);
          const isFlagged = Boolean(flaggedIds[q.id]);
          const isActive = idx === currentIndex;

          const tileClass = isFlagged
            ? 'bg-warning-soft text-warning border-warning/55 hover:bg-amber-200/75'
            : isAnswered
            ? 'bg-success-soft text-success border-success/40 hover:bg-emerald-200/75'
            : 'bg-canvas text-ink-600 border-border hover:bg-border/50 hover:text-ink-900';

          const subLabel = isAnswered
            ? `${savedAns?.optionKey}${isFlagged ? '?' : ''}`
            : isFlagged
            ? '?'
            : '—';

          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onSelectQuestion(idx)}
              aria-label={`Soal ${q.number}, ${
                isAnswered ? `dijawab ${savedAns?.optionKey}` : 'belum dijawab'
              }${isFlagged ? ', ditandai ragu-ragu' : ''}${isActive ? ', sedang aktif' : ''}`}
              aria-current={isActive ? 'step' : undefined}
              className={`min-h-[44px] min-w-[44px] rounded-lg border text-xs font-mono tabular-nums font-semibold flex flex-col items-center justify-center leading-tight cursor-pointer ${tileClass} ${
                isActive ? 'ring-2 ring-offset-2 ring-brand-600 font-bold' : ''
              }`}
            >
              <span>{q.number}</span>
              <span className="text-[10px] font-bold">{subLabel}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
