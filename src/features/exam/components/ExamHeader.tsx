import { AlertTriangle, Clock, LayoutGrid, WifiOff } from 'lucide-react';
import type { SubjectCode } from '../../../shared/types/domain';
import { formatClock } from '../../../shared/utils/formatters';

interface ExamHeaderProps {
  sessionTitle: string;
  remainingSeconds: number | null;
  subject: SubjectCode;
  topic: string;
  questionNumber: number;
  totalQuestions: number;
  answeredCount: number;
  unansweredCount: number;
  isOffline: boolean;
  onOpenMobileGrid: () => void;
  onOpenFinishModal: () => void;
}

export function ExamHeader({
  sessionTitle,
  remainingSeconds,
  subject,
  topic,
  questionNumber,
  totalQuestions,
  answeredCount,
  unansweredCount,
  isOffline,
  onOpenMobileGrid,
  onOpenFinishModal,
}: ExamHeaderProps) {
  const isLowTime = remainingSeconds !== null && remainingSeconds <= 300;

  return (
    <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-md border-b border-border pt-safe">
      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2.5 sm:gap-4">
        {/* Left: Server-synced Timer + Mode/Topic */}
        <div className="min-w-0 flex items-center gap-2.5 sm:gap-4">
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[10px] font-mono tabular-nums text-sm sm:text-base font-bold whitespace-nowrap shrink-0 border ${
              isLowTime
                ? 'bg-danger-soft text-danger border-danger/30'
                : 'bg-canvas text-ink-900 border-border'
            }`}
            aria-label={
              remainingSeconds !== null
                ? `Sisa waktu ${formatClock(remainingSeconds)}${
                    isLowTime ? ', waktu hampir habis' : ''
                  }`
                : 'Mode tanpa batas waktu'
            }
          >
            {isLowTime ? (
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <Clock className="w-4 h-4 text-brand-600 shrink-0" aria-hidden="true" />
            )}
            <span>
              {remainingSeconds !== null ? formatClock(remainingSeconds) : 'Tanpa Batas'}
            </span>
          </div>

          <div className="hidden md:flex flex-col min-w-0">
            <span className="text-xs font-semibold text-ink-900 truncate">{sessionTitle}</span>
            <span className="text-xs text-ink-600 truncate">
              <strong className="font-mono text-brand-700">{subject}</strong> · {topic}
            </span>
          </div>
        </div>

        {/* Right: Progress + Mobile Grid Trigger + Finish CTA */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden sm:flex items-center gap-3 text-xs font-mono tabular-nums text-ink-600">
            <span>
              Dijawab <strong className="text-success">{answeredCount}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Belum <strong className="text-danger">{unansweredCount}</strong>
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenMobileGrid}
            aria-label={`Buka daftar soal, saat ini nomor ${questionNumber} dari ${totalQuestions}`}
            className="lg:hidden min-h-[44px] px-3 py-2 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-900 bg-canvas border border-border hover:bg-brand-50 rounded-[10px] cursor-pointer whitespace-nowrap"
          >
            <LayoutGrid className="w-4 h-4 text-brand-600 shrink-0" aria-hidden="true" />
            <span className="font-mono tabular-nums">
              {questionNumber}/{totalQuestions}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenFinishModal}
            className="min-h-[44px] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-ink-900 hover:bg-ink-900/90 rounded-[10px] cursor-pointer whitespace-nowrap"
          >
            Selesai
          </button>
        </div>
      </div>

      {isOffline && (
        <div
          role="alert"
          className="bg-warning-soft border-t border-warning/20 px-4 py-2 text-xs text-warning flex items-center justify-center gap-2"
        >
          <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Koneksi terputus. Jawaban tidak tersimpan hingga sambungan internet pulih.
          </span>
        </div>
      )}
    </header>
  );
}
