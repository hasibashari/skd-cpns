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
          ? 'Ringkasan Pra-Ujian · Simulasi CAT Penuh'
          : 'Ringkasan Pra-Ujian · Mode Latihan Terarah'
      }
      onClose={onClose}
      closeDisabled={starting}
      desktopMaxWidthClass="sm:max-w-2xl"
      footer={
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5">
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
            size="lg"
            loading={starting}
            onClick={onStart}
            className="w-full sm:w-auto"
          >
            {starting ? 'Menyiapkan Sesi...' : 'Mulai Ujian'}
          </Button>
        </div>
      }
    >
      {target && (
        <div className="space-y-5">
          <p className="text-sm sm:text-base text-ink-600 leading-relaxed">
            {target.description}
          </p>

          <div className="grid grid-cols-2 gap-4 py-4 border-y border-border">
            <div className="flex items-start gap-3">
              <FileText className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs text-ink-600">Jumlah Soal</p>
                <p className="text-base font-bold text-ink-900 font-mono tabular-nums">
                  {target.questionCount} soal
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs text-ink-600">Durasi Pengerjaan</p>
                <p className="text-base font-bold text-ink-900 font-mono tabular-nums">
                  {durationMinutes !== null ? `${durationMinutes} menit` : 'Tanpa batas waktu'}
                </p>
              </div>
            </div>
          </div>

          {policy && (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink-900">
                <ShieldCheck className="w-4 h-4 text-brand-600 shrink-0" aria-hidden="true" />
                <span>
                  {target.mode === 'SIMULATION'
                    ? 'Acuan Passing Grade SKD 2026 (Jalur Umum)'
                    : 'Aturan Penilaian Mode Latihan'}
                </span>
              </div>

              {target.mode === 'SIMULATION' && (
                <div className="grid grid-cols-3 gap-3 text-sm bg-canvas p-4 rounded-xl border border-border/70">
                  <div>
                    <p className="text-xs font-medium text-ink-600">TWK</p>
                    <p className="mt-0.5 font-mono tabular-nums font-bold text-ink-900">
                      ≥ {policy.simulation.passingGrade.TWK}
                    </p>
                    <p className="text-xs text-ink-600">Benar +5</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-ink-600">TIU</p>
                    <p className="mt-0.5 font-mono tabular-nums font-bold text-ink-900">
                      ≥ {policy.simulation.passingGrade.TIU}
                    </p>
                    <p className="text-xs text-ink-600">Benar +5</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-ink-600">TKP</p>
                    <p className="mt-0.5 font-mono tabular-nums font-bold text-ink-900">
                      ≥ {policy.simulation.passingGrade.TKP}
                    </p>
                    <p className="text-xs text-ink-600">Poin 1–5</p>
                  </div>
                </div>
              )}

              <p className="text-xs sm:text-sm text-ink-600 leading-relaxed">
                {target.mode === 'SIMULATION'
                  ? 'Timer dihitung berdasarkan waktu server. Bila halaman dimuat ulang, sisa waktu dan jawaban tersimpan tetap dilanjutkan otomatis.'
                  : 'Mode latihan tidak menampilkan status kelulusan simulasi penuh, tetapi memberikan skor subtes dan pembahasan lengkap segera setelah selesai.'}
              </p>
            </div>
          )}

          {error && <ErrorAlert message={error} />}
        </div>
      )}
    </BottomSheet>
  );
}
