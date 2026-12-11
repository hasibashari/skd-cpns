import { ArrowLeft, WifiOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useReadingPreference } from '../../../shared/hooks/useReadingPreference';
import { formatClock } from '../../../shared/utils/formatters';

interface ExamHeaderProps {
  sessionTitle: string;
  sessionMode: 'SIMULATION' | 'PRACTICE';
  remainingSeconds: number | null;
  questionNumber: number;
  totalQuestions: number;
  isOffline: boolean;
  onOpenMobileGrid: () => void;
  onOpenFinishModal: () => void;
}

export function ExamHeader({
  sessionTitle,
  sessionMode,
  remainingSeconds,
  questionNumber,
  totalQuestions,
  isOffline,
  onOpenMobileGrid,
  onOpenFinishModal,
}: ExamHeaderProps) {
  const navigate = useNavigate();
  const isLowTime = remainingSeconds !== null && remainingSeconds <= 300;
  const { fontSize, setFontSize } = useReadingPreference();

  const toggleFontSize = () => {
    setFontSize(fontSize === 'large' ? 'normal' : 'large');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-outline bg-surface pt-safe">
      <div className="h-14 px-3 sm:px-6 flex items-center justify-between gap-2 sm:gap-4">
        {/* Left: Back icon + Session Title */}
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <button
            type="button"
            onClick={() => navigate('/')}
            aria-label={sessionMode === 'PRACTICE' ? 'Kembali ke Beranda' : 'Kembali'}
            className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg border border-outline bg-surface text-on-surface hover:bg-canvas transition-colors duration-100 ease-out shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 sm:w-[18px] sm:h-[18px]" aria-hidden="true" />
          </button>
          <h1 className="text-[14px] sm:text-[16px] leading-[20px] sm:leading-[24px] font-semibold text-on-surface truncate">
            {sessionTitle}
          </h1>
        </div>

        {/* Right: Timer + Font Size Toggle + Mobile Daftar Soal + Selesai */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <span
            aria-label={
              remainingSeconds !== null
                ? `Sisa waktu ${formatClock(remainingSeconds)}${
                    isLowTime ? ', waktu hampir habis' : ''
                  }`
                : 'Tanpa batas waktu'
            }
            className={`font-mono text-[12px] sm:text-[18px] leading-[16px] sm:leading-[24px] font-semibold tabular-nums whitespace-nowrap ${
              isLowTime ? 'text-error' : 'text-on-surface'
            }`}
          >
            {remainingSeconds !== null ? formatClock(remainingSeconds) : 'Tanpa Batas'}
          </span>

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
            className={`inline-flex items-center justify-center h-8 sm:h-9 px-2 rounded-lg border font-mono text-[12px] font-semibold transition-colors duration-100 ease-out cursor-pointer ${
              fontSize === 'large'
                ? 'border-primary bg-primary-tint text-on-primary-tint'
                : 'border-outline bg-surface text-on-surface-variant hover:bg-canvas hover:text-on-surface'
            }`}
          >
            {fontSize === 'large' ? 'A-' : 'A+'}
          </button>

          <button
            type="button"
            onClick={onOpenMobileGrid}
            aria-label={`Buka daftar soal, saat ini nomor ${questionNumber} dari ${totalQuestions}`}
            className="lg:hidden inline-flex items-center justify-center rounded-lg border border-outline bg-surface text-on-surface px-2.5 py-1.5 text-[12px] leading-[16px] font-medium hover:bg-canvas transition-colors duration-100 ease-out cursor-pointer whitespace-nowrap"
          >
            Daftar Soal
          </button>

          <button
            type="button"
            onClick={onOpenFinishModal}
            className="inline-flex items-center justify-center rounded-lg border border-outline bg-surface text-on-surface px-2.5 sm:px-4 py-1.5 text-[12px] sm:text-[14px] leading-[16px] sm:leading-[20px] font-semibold hover:bg-canvas transition-colors duration-100 ease-out cursor-pointer whitespace-nowrap"
          >
            Selesai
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
