import type { OptionKey } from '../../../shared/types/domain';
import type { ActiveQuestion } from '../types/exam.types';

interface NavigationGridProps {
  questions: ActiveQuestion[];
  answers: Record<number, { selectedOptionId: number | null; optionKey: OptionKey | null }>;
  currentIndex: number;
  answeredCount: number;
  unansweredCount: number;
  onSelectQuestion: (index: number) => void;
}

export function NavigationGrid({
  questions,
  answers,
  currentIndex,
  answeredCount,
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

      {/* Accessible dual-coded legend (never color alone) */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-600 pb-3 border-b border-border">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="w-3.5 h-3.5 rounded bg-success-soft border border-success/40 inline-block"
            aria-hidden="true"
          />
          Dijawab ({answeredCount})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="w-3.5 h-3.5 rounded bg-danger-soft border border-danger/40 inline-block"
            aria-hidden="true"
          />
          Belum ({unansweredCount})
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="w-3.5 h-3.5 rounded bg-surface ring-2 ring-brand-600 inline-block"
            aria-hidden="true"
          />
          Soal aktif
        </span>
      </div>

      <div className="grid grid-cols-5 gap-2 max-h-[55vh] lg:max-h-[calc(100vh-280px)] overflow-y-auto pr-1 py-1">
        {questions.map((q, idx) => {
          const savedAns = answers[q.id];
          const isAnswered = Boolean(savedAns?.selectedOptionId);
          const isActive = idx === currentIndex;
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onSelectQuestion(idx)}
              aria-label={`Soal ${q.number}, ${
                isAnswered ? `sudah dijawab opsi ${savedAns?.optionKey}` : 'belum dijawab'
              }${isActive ? ', soal aktif' : ''}`}
              aria-current={isActive ? 'step' : undefined}
              className={`min-h-[44px] min-w-[44px] rounded-[10px] border text-xs font-mono tabular-nums font-semibold flex flex-col items-center justify-center leading-tight cursor-pointer transition-colors ${
                isAnswered
                  ? 'bg-success-soft text-success border-success/35 hover:bg-emerald-200/70'
                  : 'bg-danger-soft text-danger border-danger/30 hover:bg-red-200/70'
              } ${isActive ? 'ring-2 ring-offset-2 ring-brand-600 font-bold' : ''}`}
            >
              <span>{q.number}</span>
              <span className="text-[10px] font-bold">
                {isAnswered ? savedAns?.optionKey : '—'}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
