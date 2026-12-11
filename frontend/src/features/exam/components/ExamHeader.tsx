import { AlertTriangle, Clock, LayoutGrid, WifiOff } from 'lucide-react';
import { useReadingPreference } from '../../../shared/hooks/useReadingPreference';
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
  flaggedCount: number;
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
  flaggedCount,
  unansweredCount,
  isOffline,
  onOpenMobileGrid,
  onOpenFinishModal,
}: ExamHeaderProps) {
  const isLowTime = remainingSeconds !== null && remainingSeconds <= 300;
  const { fontSize, setFontSize } = useReadingPreference();

  const toggleFontSize = () => {
    setFontSize(fontSize === 'large' ? 'normal' : 'large');
  };

  return (
    <header className="sticky top-0 z-30 bg-brand-900 text-white border-b border-white/10 pt-safe">
      <div className="max-w-[1280px] mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Server-synced Timer + Exam Identity */}
        <div className="min-w-0 flex items-center gap-2.5 sm:gap-4">
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-mono tabular-nums text-sm sm:text-base font-bold whitespace-nowrap shrink-0 border ${
              isLowTime
                ? 'bg-danger text-white border-red-400'
                : 'bg-white/10 text-white border-white/15'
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
              <Clock className="w-4 h-4 text-brand-100 shrink-0" aria-hidden="true" />
            )}
            <span>
              {remainingSeconds !== null ? formatClock(remainingSeconds) : 'Tanpa Batas'}
            </span>
          </div>

          <div className="hidden md:flex flex-col min-w-0">
            <span className="text-xs font-semibold text-white truncate">{sessionTitle}</span>
            <span className="text-xs text-brand-100/85 truncate">
              <strong className="font-mono text-white">{subject}</strong> — {topic}
            </span>
          </div>
        </div>

        {/* Right: Desktop Progress + Quick Font Toggle + Mobile Grid Trigger + Finish CTA */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <div className="hidden xl:flex items-center gap-3 text-xs font-mono tabular-nums text-brand-100/90 mr-1">
            <span>
              Dijawab <strong className="text-emerald-300">{answeredCount}</strong>
            </span>
            {flaggedCount > 0 && (
              <span>
                Ragu <strong className="text-amber-300">{flaggedCount}</strong>
              </span>
            )}
            <span>
              Kosong <strong className="text-white">{unansweredCount}</strong>
            </span>
          </div>

          {/* Instant Reading Font Size Control right inside Exam Header */}
          <button
            type="button"
            onClick={toggleFontSize}
            aria-label={
              fontSize === 'large'
                ? 'Kembalikan ukuran teks soal ke standar'
                : 'Perbesar ukuran teks soal'
            }
            aria-pressed={fontSize === 'large'}
            title={fontSize === 'large' ? 'Ukuran teks: Besar' : 'Ukuran teks: Standar'}
            className={`min-h-[40px] min-w-[40px] px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold border cursor-pointer whitespace-nowrap ${
              fontSize === 'large'
                ? 'bg-white text-brand-900 border-white'
                : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
            }`}
          >
            {fontSize === 'large' ? 'A-' : 'A+'}
          </button>

          <button
            type="button"
            onClick={onOpenMobileGrid}
            aria-label={`Buka daftar nomor soal, saat ini nomor ${questionNumber} dari ${totalQuestions}`}
            className="lg:hidden min-h-[40px] px-2.5 py-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-white bg-white/10 border border-white/20 hover:bg-white/20 rounded-lg cursor-pointer whitespace-nowrap"
          >
            <LayoutGrid className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-mono tabular-nums">
              {questionNumber}/{totalQuestions}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenFinishModal}
            className="min-h-[40px] px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold text-brand-900 bg-white hover:bg-brand-50 rounded-lg cursor-pointer whitespace-nowrap"
          >
            Selesai
          </button>
        </div>
      </div>

      {isOffline && (
        <div
          role="alert"
          className="bg-warning-soft border-t border-warning/25 px-4 py-2 text-xs text-warning flex items-center justify-center gap-2"
        >
          <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            Koneksi terputus. Pilihan Anda tetap dijaga secara lokal hingga dapat disimpan ulang.
          </span>
        </div>
      )}
    </header>
  );
}
