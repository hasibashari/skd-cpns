import { ArrowLeft, Clock, LayoutGrid, WifiOff } from 'lucide-react';
import { useReadingPreference } from '../../../shared/hooks/useReadingPreference';
import { formatClock } from '../../../shared/utils/formatters';

interface ExamHeaderProps {
  sessionTitle: string;
  sessionMode: 'SIMULATION' | 'PRACTICE';
  remainingSeconds: number | null;
  subjectLabel?: string;
  questionNumber: number;
  totalQuestions: number;
  isOffline: boolean;
  onRequestLeave: () => void;
  onOpenMobileGrid: () => void;
  onOpenFinishModal: () => void;
}

export function ExamHeader({
  sessionTitle,
  sessionMode,
  remainingSeconds,
  subjectLabel,
  questionNumber,
  totalQuestions,
  isOffline,
  onRequestLeave,
  onOpenMobileGrid,
  onOpenFinishModal,
}: ExamHeaderProps) {
  const isSimulation = sessionMode === 'SIMULATION';
  const isLowTime = remainingSeconds !== null && remainingSeconds <= 300;
  const { fontSize, setFontSize } = useReadingPreference();

  const toggleFontSize = () => {
    setFontSize(fontSize === 'large' ? 'normal' : 'large');
  };

  const headerSurface = isSimulation
    ? 'bg-exam-navy text-on-exam-navy border-b border-exam-navy-border'
    : 'bg-surface text-on-surface border-b border-outline';

  const subtleBtnClass = isSimulation
    ? 'border-exam-navy-border bg-white/5 text-on-exam-navy hover:bg-white/12'
    : 'border-outline bg-surface text-on-surface hover:bg-canvas';

  const fontBtnActiveClass = isSimulation
    ? 'border-white/50 bg-white/18 text-white'
    : 'border-practice bg-practice-tint text-on-practice-tint';

  const fontBtnInactiveClass = isSimulation
    ? 'border-exam-navy-border bg-white/5 text-on-exam-navy-muted hover:bg-white/12 hover:text-white'
    : 'border-outline bg-surface text-on-surface-variant hover:bg-canvas hover:text-on-surface';

  const finishBtnClass = isSimulation
    ? 'border-white/25 bg-white text-exam-navy hover:bg-white/90'
    : 'border-practice bg-practice text-on-practice hover:bg-practice-hover';

  const timerAriaLabel =
    remainingSeconds !== null
      ? `Sisa waktu ${formatClock(remainingSeconds)}${isLowTime ? ', waktu hampir habis' : ''}`
      : 'Tanpa batas waktu';

  return (
    <header className={`sticky top-0 z-30 pt-safe ${headerSurface}`}>
      {/* Primary Row: Mobile (Back + Title + Selesai), Desktop (All controls in 1 spacious row) */}
      <div className="h-12 sm:h-14 px-3 sm:px-6 flex items-center justify-between gap-2.5 sm:gap-4">
        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={onRequestLeave}
            aria-label={isSimulation ? 'Keluar dari simulasi' : 'Keluar dari latihan'}
            className={`inline-flex items-center justify-center w-10 h-10 rounded-lg border transition-colors duration-100 ease-out shrink-0 cursor-pointer ${subtleBtnClass}`}
          >
            <ArrowLeft className="w-[18px] h-[18px]" aria-hidden="true" />
          </button>

          <div className="min-w-0 flex items-baseline gap-2.5">
            <h1 className="text-[14px] sm:text-[16px] leading-[20px] sm:leading-[24px] font-semibold truncate">
              {sessionTitle}
            </h1>
            <span
              className={`hidden md:inline text-[12px] leading-[16px] font-medium whitespace-nowrap shrink-0 ${
                isSimulation ? 'text-on-exam-navy-muted' : 'text-practice'
              }`}
            >
              {isSimulation ? 'Simulasi Resmi' : 'Latihan Santai'}
            </span>
          </div>
        </div>

        {/* Desktop & Tablet Controls (>= sm) */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          <div
            aria-label={timerAriaLabel}
            className={`hidden sm:inline-flex items-center gap-1.5 font-mono text-[16px] leading-[22px] font-semibold tabular-nums whitespace-nowrap px-2.5 py-1 rounded-md ${
              isLowTime
                ? isSimulation
                  ? 'bg-error text-white'
                  : 'bg-error-tint text-on-error-tint'
                : isSimulation
                  ? 'text-on-exam-navy'
                  : 'text-on-surface-variant text-[13px]'
            }`}
          >
            {remainingSeconds !== null && (
              <Clock className="w-4 h-4 shrink-0 opacity-80" aria-hidden="true" />
            )}
            <span>{remainingSeconds !== null ? formatClock(remainingSeconds) : 'Tanpa Batas'}</span>
          </div>

          <button
            type="button"
            onClick={toggleFontSize}
            aria-label={
              fontSize === 'large'
                ? 'Kembalikan ukuran teks ke standar'
                : 'Perbesar ukuran teks soal'
            }
            aria-pressed={fontSize === 'large'}
            title={fontSize === 'large' ? 'Ukuran teks: Besar' : 'Ukuran teks: Standar'}
            className={`hidden sm:inline-flex items-center justify-center h-10 min-w-[40px] px-2.5 rounded-lg border font-mono text-[13px] font-semibold transition-colors duration-100 ease-out cursor-pointer ${
              fontSize === 'large' ? fontBtnActiveClass : fontBtnInactiveClass
            }`}
          >
            {fontSize === 'large' ? 'A-' : 'A+'}
          </button>

          <button
            type="button"
            onClick={onOpenMobileGrid}
            aria-label={`Buka daftar soal, saat ini nomor ${questionNumber} dari ${totalQuestions}`}
            className={`hidden sm:inline-flex lg:hidden items-center justify-center gap-1.5 h-10 px-3 rounded-lg border text-[13px] leading-[18px] font-medium transition-colors duration-100 ease-out cursor-pointer whitespace-nowrap ${subtleBtnClass}`}
          >
            <LayoutGrid className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Daftar Soal</span>
          </button>

          <button
            type="button"
            onClick={onOpenFinishModal}
            className={`inline-flex items-center justify-center h-10 px-3.5 sm:px-4 rounded-lg border text-[13px] sm:text-[14px] leading-[18px] sm:leading-[20px] font-semibold transition-colors duration-100 ease-out cursor-pointer whitespace-nowrap ${finishBtnClass}`}
          >
            Selesai
          </button>
        </div>
      </div>

      {/* Compact Mobile Utility Strip (< sm): generous touch targets, zero cramped title */}
      <div
        className={`sm:hidden h-11 px-3 flex items-center justify-between gap-2 border-t ${
          isSimulation ? 'border-exam-navy-border bg-black/15' : 'border-outline bg-canvas/70'
        }`}
      >
        <div
          aria-label={timerAriaLabel}
          className={`inline-flex items-center gap-1.5 font-mono text-[13px] leading-[18px] font-semibold tabular-nums whitespace-nowrap px-2 py-0.5 rounded ${
            isLowTime
              ? isSimulation
                ? 'bg-error text-white'
                : 'bg-error-tint text-on-error-tint'
              : isSimulation
                ? 'text-on-exam-navy'
                : 'text-practice'
          }`}
        >
          {remainingSeconds !== null && (
            <Clock className="w-3.5 h-3.5 shrink-0 opacity-80" aria-hidden="true" />
          )}
          <span>{remainingSeconds !== null ? formatClock(remainingSeconds) : 'Tanpa Batas'}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleFontSize}
            aria-label={
              fontSize === 'large'
                ? 'Kembalikan ukuran teks ke standar'
                : 'Perbesar ukuran teks soal'
            }
            aria-pressed={fontSize === 'large'}
            className={`inline-flex items-center justify-center h-9 min-w-[40px] px-2.5 rounded-lg border font-mono text-[12px] font-semibold transition-colors duration-100 ease-out cursor-pointer ${
              fontSize === 'large' ? fontBtnActiveClass : fontBtnInactiveClass
            }`}
          >
            {fontSize === 'large' ? 'A-' : 'A+'}
          </button>

          <button
            type="button"
            onClick={onOpenMobileGrid}
            aria-label={`Buka daftar soal, saat ini nomor ${questionNumber} dari ${totalQuestions}`}
            className={`inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border text-[12px] leading-[16px] font-semibold transition-colors duration-100 ease-out cursor-pointer whitespace-nowrap ${subtleBtnClass}`}
          >
            <LayoutGrid className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="font-mono tabular-nums">
              {subjectLabel ? `${subjectLabel} ${questionNumber}/${totalQuestions}` : `Soal ${questionNumber}/${totalQuestions}`}
            </span>
          </button>
        </div>
      </div>

      {isOffline && (
        <div
          role="alert"
          className="bg-warning-tint border-t border-warning/30 px-4 py-2 text-[12px] leading-[16px] font-medium text-on-warning-tint flex items-center justify-center gap-2"
        >
          <WifiOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>
            Koneksi terputus. Pilihan Anda dijaga secara lokal hingga dapat disimpan ulang.
          </span>
        </div>
      )}
    </header>
  );
}
