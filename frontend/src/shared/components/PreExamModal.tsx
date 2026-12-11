import { useEffect, useMemo, useState } from 'react';
import { Clock, FileText, ShieldCheck, Shuffle } from 'lucide-react';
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

export interface PreExamStartOptions {
  limit: number | null;
  shuffle: boolean;
}

interface PreExamModalProps {
  target: PreExamTarget | null;
  policy: PolicyConfig | null;
  starting: boolean;
  error: string | null;
  onClose: () => void;
  onStart: (options?: PreExamStartOptions) => void;
}

function buildDrillCountOptions(totalAvailable: number): Array<number | null> {
  if (totalAvailable <= 1) return [null];
  const basePresets = totalAvailable <= 5 ? [3] : [5, 10, 20];
  const validPresets = basePresets.filter((n) => n < totalAvailable);
  return [...validPresets, null];
}

export function PreExamModal({
  target,
  policy,
  starting,
  error,
  onClose,
  onStart,
}: PreExamModalProps) {
  const [selectedLimit, setSelectedLimit] = useState<number | null>(null);
  const [shuffle, setShuffle] = useState<boolean>(false);

  useEffect(() => {
    setSelectedLimit(null);
    setShuffle(false);
  }, [target?.title, target?.mode, target?.questionCount, target?.subject, target?.topic]);

  const countOptions = useMemo(
    () => (target && target.mode === 'PRACTICE' ? buildDrillCountOptions(target.questionCount) : []),
    [target]
  );

  const durationMinutes =
    target && target.durationSeconds !== null
      ? Math.round(target.durationSeconds / 60)
      : null;

  const isPractice = target?.mode === 'PRACTICE';
  const effectiveQuestionCount = target
    ? isPractice && selectedLimit !== null
      ? Math.min(selectedLimit, target.questionCount)
      : target.questionCount
    : 0;

  const handleConfirmStart = () => {
    if (isPractice) {
      onStart({ limit: selectedLimit, shuffle });
      return;
    }
    onStart();
  };

  return (
    <BottomSheet
      open={Boolean(target)}
      title={target?.title ?? ''}
      subtitle={
        target?.mode === 'SIMULATION'
          ? 'Simulasi CAT · Timer Server'
          : 'Mode Latihan & Drill · Tanpa Timer'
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
            onClick={handleConfirmStart}
            className="w-full sm:w-auto"
          >
            {starting ? 'Menyiapkan...' : isPractice ? 'Mulai Latihan' : 'Mulai Ujian'}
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
                  {effectiveQuestionCount} soal
                  {isPractice && shuffle ? ' · Acak' : ''}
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

          {/* Drill Customization Controls (PRACTICE mode only) */}
          {isPractice && (
            <div className="space-y-4 rounded-xl border border-outline bg-canvas p-4">
              {countOptions.length > 1 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
                      Jumlah Soal Drill
                    </span>
                    <span className="font-mono text-[12px] text-on-surface-variant tabular-nums">
                      Tersedia {target.questionCount} soal
                    </span>
                  </div>
                  <div
                    role="radiogroup"
                    aria-label="Pilih jumlah soal drill"
                    className="flex flex-wrap items-center gap-2"
                  >
                    {countOptions.map((opt) => {
                      const active = selectedLimit === opt;
                      const label = opt === null ? `Semua (${target.questionCount})` : `${opt} Soal`;
                      return (
                        <button
                          key={opt === null ? 'all' : opt}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          disabled={starting}
                          onClick={() => setSelectedLimit(opt)}
                          className={`min-h-[38px] px-3.5 py-1.5 rounded-lg border text-[13px] leading-[18px] font-medium font-mono tabular-nums whitespace-nowrap transition-colors duration-100 ease-out cursor-pointer disabled:opacity-50 ${
                            active
                              ? 'border-primary bg-primary text-on-primary'
                              : 'border-outline bg-surface text-on-surface hover:border-on-surface-variant/40'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[13px] leading-[18px] font-semibold text-on-surface">
                  <Shuffle className="w-3.5 h-3.5 text-primary shrink-0" aria-hidden="true" />
                  <span>Urutan Soal</span>
                </div>
                <div
                  role="radiogroup"
                  aria-label="Pilih urutan soal"
                  className="grid grid-cols-2 gap-2"
                >
                  {(
                    [
                      { value: false, label: 'Urut', desc: 'Sesuai urutan bank soal' },
                      { value: true, label: 'Acak', desc: 'Diacak otomatis tiap sesi' },
                    ] as const
                  ).map((item) => {
                    const active = shuffle === item.value;
                    return (
                      <button
                        key={String(item.value)}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        disabled={starting}
                        onClick={() => setShuffle(item.value)}
                        className={`min-h-[44px] px-3 py-2 rounded-lg border text-left transition-colors duration-100 ease-out cursor-pointer disabled:opacity-50 ${
                          active
                            ? 'border-primary bg-primary-tint text-on-surface'
                            : 'border-outline bg-surface text-on-surface hover:border-on-surface-variant/40'
                        }`}
                      >
                        <span className="block text-[13px] leading-[18px] font-semibold">
                          {item.label}
                        </span>
                        <span className="block text-[11px] leading-[15px] text-on-surface-variant">
                          {item.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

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
