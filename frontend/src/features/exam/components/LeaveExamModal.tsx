import { AlertTriangle, Clock } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { Dialog } from '../../../shared/components/Dialog';
import { formatClock } from '../../../shared/utils/formatters';

interface LeaveExamModalProps {
  open: boolean;
  sessionMode: 'SIMULATION' | 'PRACTICE';
  remainingSeconds: number | null;
  onStay: () => void;
  onConfirmLeave: () => void;
}

export function LeaveExamModal({
  open,
  sessionMode,
  remainingSeconds,
  onStay,
  onConfirmLeave,
}: LeaveExamModalProps) {
  const isSimulation = sessionMode === 'SIMULATION';

  return (
    <Dialog
      open={open}
      title={isSimulation ? 'Keluar dari Ruang Simulasi?' : 'Keluar dari Sesi Latihan?'}
      subtitle={isSimulation ? 'Simulasi CAT Resmi' : 'Mode Latihan'}
      onClose={onStay}
      footer={
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
          <Button
            variant="secondary"
            size="md"
            onClick={onConfirmLeave}
            className="w-full sm:w-auto"
          >
            Keluar Sementara
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={onStay}
            className="w-full sm:w-auto"
          >
            Tetap di Sesi
          </Button>
        </div>
      }
    >
      <div className="space-y-3.5">
        {isSimulation ? (
          <>
            <div className="p-3.5 rounded-lg bg-warning-tint border border-warning/30 text-[13px] leading-[19px] text-on-warning-tint flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-warning" aria-hidden="true" />
              <span>
                Timer simulasi dihitung di server dan{' '}
                <strong className="font-semibold">tetap berjalan</strong> meskipun Anda meninggalkan
                halaman ini.
              </span>
            </div>

            {remainingSeconds !== null && (
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-canvas border border-outline">
                <span className="inline-flex items-center gap-2 text-[13px] font-medium text-on-surface-variant">
                  <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Sisa waktu saat ini
                </span>
                <span className="font-mono text-[15px] font-semibold text-on-surface tabular-nums">
                  {formatClock(remainingSeconds)}
                </span>
              </div>
            )}

            <p className="text-[13px] leading-[19px] text-on-surface-variant">
              Seluruh jawaban yang sudah tersimpan tetap aman. Anda dapat melanjutkan sesi ini dari
              Beranda atau halaman Riwayat selama waktu masih tersedia.
            </p>
          </>
        ) : (
          <p className="text-[14px] leading-[21px] text-on-surface-variant">
            Jawaban yang sudah Anda pilih tersimpan otomatis. Sesi latihan ini tidak memiliki batas
            waktu dan dapat dilanjutkan kapan saja dari Beranda atau Riwayat.
          </p>
        )}
      </div>
    </Dialog>
  );
}
