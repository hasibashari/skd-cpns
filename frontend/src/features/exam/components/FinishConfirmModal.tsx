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
      title="Konfirmasi Selesai Ujian"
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
            Kembali Mengerjakan
          </Button>
          <Button
            variant="primary"
            size="md"
            loading={finishing}
            onClick={onConfirm}
            className="w-full sm:w-auto"
          >
            {finishing ? 'Menghitung Skor...' : 'Ya, Selesaikan Ujian'}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <p className="text-sm text-ink-600 leading-relaxed">
          Setelah ujian diakhiri, seluruh jawaban akan dikunci dan sistem akan menghitung skor
          akhir Anda secara otomatis.
        </p>

        <div className="bg-canvas border border-border rounded-xl p-4 grid grid-cols-3 gap-3 text-sm">
          <div>
            <p className="text-xs text-ink-600">Dijawab</p>
            <p className="mt-0.5 font-mono tabular-nums text-lg font-bold text-success">
              {answeredCount}
            </p>
          </div>
          <div>
            <p className="text-xs text-ink-600">Ragu-ragu</p>
            <p className="mt-0.5 font-mono tabular-nums text-lg font-bold text-warning">
              {flaggedCount}
            </p>
          </div>
          <div>
            <p className="text-xs text-ink-600">Kosong</p>
            <p className="mt-0.5 font-mono tabular-nums text-lg font-bold text-ink-900">
              {unansweredCount}
            </p>
          </div>
        </div>

        {flaggedCount > 0 && (
          <div className="p-3.5 rounded-xl bg-warning-soft border border-warning/25 text-xs text-warning flex items-start gap-2">
            <Flag className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Terdapat <strong className="font-mono">{flaggedCount}</strong> soal yang masih
              ditandai Ragu-ragu. Anda masih dapat meninjaunya sebelum mengakhiri ujian.
            </span>
          </div>
        )}

        {unansweredCount > 0 && (
          <div className="p-3.5 rounded-xl bg-canvas border border-border text-xs text-ink-600 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-warning shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              Masih ada <strong className="font-mono text-ink-900">{unansweredCount}</strong> soal
              yang belum dijawab. Soal kosong bernilai 0.
            </span>
          </div>
        )}

        {error && <ErrorAlert message={error} />}
      </div>
    </Dialog>
  );
}
