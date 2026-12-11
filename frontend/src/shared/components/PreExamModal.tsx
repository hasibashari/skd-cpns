import { Clock, FileText, ShieldCheck } from 'lucide-react';
import type { PolicyConfig, SubjectCode } from '../types/domain';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { ErrorAlert } from './ErrorAlert';

export interface PreExamTarget {
  title: string;
  description: string;
  mode: 'SIMULATION' | 'PRACTICE';
  questionCount: number;
  durationSeconds: number | null;
  packageId?: number;
  subject?: SubjectCode;
  topic?: string | null;
}

interface PreExamModalProps {
  target: PreExamTarget | null;
  policy: PolicyConfig | null;
  starting: boolean;
  error: string | null;
  onClose: () => void;
  onStart: () => void;
}

export function PreExamModal({
  target,
  policy,
  starting,
  error,
  onClose,
  onStart,
}: PreExamModalProps) {
  const durationMinutes =
    target && target.durationSeconds !== null
      ? Math.round(target.durationSeconds / 60)
      : null;

  return (
    <BottomSheet
      open={Boolean(target)}
      title={target?.title ?? ''}
      subtitle={
        target?.mode === 'SIMULATION'
          ? 'Simulasi CAT · Timer Server'
          : 'Latihan Soal · Tanpa Timer'
      }
      onClose={onClose}
      closeDisabled={starting}
      desktopMaxWidthClass="sm:max-w-lg"
      footer={
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2">
          <Button
            variant="secondary"
            size="md"
            onClick={onClose}
            disabled={starting}
            className="w-full sm:w-auto"
          >
            Batal
          </Button>
          <Button
            variant="primary"
            size="md"
            loading={starting}
            onClick={onStart}
            className="w-full sm:w-auto"
          >
            {starting ? 'Menyiapkan...' : 'Mulai Ujian'}
          </Button>
        </div>
      }
    >
      {target && (
        <div className="space-y-4">
          <p className="text-[14px] leading-[22px] text-on-surface-variant">
            {target.description}
          </p>

          <div className="grid grid-cols-2 gap-4 py-3.5 border-y border-outline">
            <div className="flex items-start gap-2.5">
              <FileText className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-[12px] font-medium text-on-surface-variant">Jumlah Soal</p>
                <p className="text-[14px] font-mono font-semibold text-on-surface tabular-nums">
                  {target.questionCount} soal
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-[12px] font-medium text-on-surface-variant">Durasi</p>
                <p className="text-[14px] font-mono font-semibold text-on-surface tabular-nums">
                  {durationMinutes !== null ? `${durationMinutes} menit` : 'Tanpa batas waktu'}
                </p>
              </div>
            </div>
          </div>

          {policy && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-on-surface">
                <ShieldCheck className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                <span>
                  {target.mode === 'SIMULATION'
                    ? 'Ambang Batas SKD 2026 (Jalur Umum)'
                    : 'Ketentuan Mode Latihan'}
                </span>
              </div>

              {target.mode === 'SIMULATION' && (
                <div className="grid grid-cols-3 gap-2.5 text-sm bg-canvas p-3 rounded-lg border border-outline">
                  <div>
                    <p className="text-[12px] font-medium text-on-surface-variant">TWK</p>
                    <p className="mt-0.5 font-mono tabular-nums font-semibold text-on-surface">
                      ≥ {policy.simulation.passingGrade.TWK}
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] font-medium text-on-surface-variant">TIU</p>
                    <p className="mt-0.5 font-mono tabular-nums font-semibold text-on-surface">
                      ≥ {policy.simulation.passingGrade.TIU}
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] font-medium text-on-surface-variant">TKP</p>
                    <p className="mt-0.5 font-mono tabular-nums font-semibold text-on-surface">
                      ≥ {policy.simulation.passingGrade.TKP}
                    </p>
                  </div>
                </div>
              )}

              <p className="text-[13px] leading-[19px] text-on-surface-variant">
                {target.mode === 'SIMULATION'
                  ? 'Timer dihitung di server. Jawaban tersimpan otomatis dan sesi dapat dilanjutkan bila halaman dimuat ulang.'
                  : 'Jawaban tersimpan otomatis. Skor subtes dan pembahasan lengkap tersedia segera setelah selesai.'}
              </p>
            </div>
          )}

          {error && <ErrorAlert message={error} />}
        </div>
      )}
    </BottomSheet>
  );
}
