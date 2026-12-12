import { AlertTriangle, Flag } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { Dialog } from '../../../shared/components/Dialog';
import { ErrorAlert } from '../../../shared/components/ErrorAlert';

interface FinishConfirmModalProps {
  open: boolean;
  answeredCount: number;
  flaggedCount: number;
  unansweredCount: number;
  finishing: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: () => void;
}

export function FinishConfirmModal({
  open,
  answeredCount,
  flaggedCount,
  unansweredCount,
  finishing,
  error,
  onCancel,
  onConfirm,
}: FinishConfirmModalProps) {
  return (
    <Dialog
      open={open}
      title="Selesaikan Ujian?"
      onClose={onCancel}
      closeDisabled={finishing}
      footer={
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
          <Button
            variant="secondary"
            size="md"
            onClick={onCancel}
            disabled={finishing}
            className="w-full sm:w-auto"
          >
            Kembali
          </Button>
          <Button
            variant="primary"
            size="md"
            loading={finishing}
            onClick={onConfirm}
            className="w-full sm:w-auto"
          >
            {finishing ? 'Menghitung Skor...' : 'Ya, Selesai'}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <p className="text-[14px] leading-[20px] text-on-surface-variant">
          Seluruh jawaban akan dikunci dan sistem akan menghitung skor akhir secara otomatis.
        </p>

        <div className="bg-canvas border border-outline rounded-lg p-3.5 grid grid-cols-3 gap-3">
          <div>
            <p className="text-[12px] font-medium text-on-surface-variant">Dijawab</p>
            <p className="mt-0.5 font-mono tabular-nums text-[18px] leading-[24px] font-semibold text-success">
              {answeredCount}
            </p>
          </div>
          <div>
            <p className="text-[12px] font-medium text-on-surface-variant">Ragu</p>
            <p className="mt-0.5 font-mono tabular-nums text-[18px] leading-[24px] font-semibold text-warning">
              {flaggedCount}
            </p>
          </div>
          <div>
            <p className="text-[12px] font-medium text-on-surface-variant">Kosong</p>
            <p className="mt-0.5 font-mono tabular-nums text-[18px] leading-[24px] font-semibold text-on-surface">
              {unansweredCount}
            </p>
          </div>
        </div>

        {flaggedCount > 0 && (
          <div className="p-3 rounded-lg bg-warning-tint border border-warning/30 text-[12px] leading-[18px] text-on-warning-tint flex items-start gap-2">
            <Flag className="w-4 h-4 shrink-0 mt-0.5 text-warning" aria-hidden="true" />
            <span>
              Terdapat <strong className="font-mono">{flaggedCount}</strong> soal yang masih
              ditandai Ragu-ragu.
            </span>
          </div>
        )}

        {unansweredCount > 0 && (
          <div className="p-3 rounded-lg bg-canvas border border-outline text-[12px] leading-[18px] text-on-surface-variant flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Masih ada <strong className="font-mono text-on-surface">{unansweredCount}</strong>{' '}
              soal kosong (bernilai 0).
            </span>
          </div>
        )}

        {error && <ErrorAlert message={error} />}
      </div>
    </Dialog>
  );
}
