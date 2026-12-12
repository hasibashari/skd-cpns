import { useEffect, useState } from 'react';
import { Clock, FileText, ShieldCheck } from 'lucide-react';
import type { PolicyConfig, SubjectCode } from '../types/domain';
import { DEFAULT_PRACTICE_SHUFFLE } from '../utils/practiceProgress';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { ErrorAlert } from './ErrorAlert';
import { PracticeOrderSelector } from './PracticeOrderSelector';
import { QuestionCountSelector } from './QuestionCountSelector';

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

export function PreExamModal({
  target,
  policy,
  starting,
  error,
  onClose,
  onStart,
}: PreExamModalProps) {
  const [selectedLimit, setSelectedLimit] = useState<number | null>(null);
  const [shuffle, setShuffle] = useState<boolean>(DEFAULT_PRACTICE_SHUFFLE);

  useEffect(() => {
    setShuffle(DEFAULT_PRACTICE_SHUFFLE);
  }, [target?.title, target?.mode, target?.questionCount, target?.subject, target?.topic]);

  const durationMinutes =
    target && target.durationSeconds !== null
      ? Math.round(target.durationSeconds / 60)
      : null;

  const isPractice = target?.mode === 'PRACTICE';
  const practiceMaxCount = target
    ? target.subject && policy
      ? Math.min(policy.simulation.distribution[target.subject], target.questionCount)
      : target.questionCount
    : 0;
  const effectiveQuestionCount = target
    ? isPractice
      ? (selectedLimit ?? 0)
      : target.questionCount
    : 0;

  const handleConfirmStart = () => {
    if (isPractice) {
      if (!selectedLimit || selectedLimit < 1) return;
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
          ? 'Simulasi CAT Resmi — Timer Server'
          : 'Mode Latihan Santai — Tanpa Timer'
      }
      onClose={onClose}
      closeDisabled={starting}
      desktopMaxWidthClass="sm:max-w-lg"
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
            variant={isPractice ? 'practice' : 'primary'}
            size="md"
            loading={starting}
            disabled={starting || (isPractice && (!selectedLimit || selectedLimit < 1))}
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
          <div className="grid grid-cols-2 gap-3 rounded-lg border border-outline bg-canvas px-4 py-3">
            <div className="flex items-start gap-2.5">
              <FileText
                className={`w-4 h-4 shrink-0 mt-0.5 ${isPractice ? 'text-practice' : 'text-primary'}`}
                aria-hidden="true"
              />
              <div>
                <p className="text-[12px] font-medium text-on-surface-variant">Jumlah Soal</p>
                <p className="text-[14px] font-mono font-semibold text-on-surface tabular-nums">
                  {effectiveQuestionCount} soal
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock
                className={`w-4 h-4 shrink-0 mt-0.5 ${isPractice ? 'text-practice' : 'text-primary'}`}
                aria-hidden="true"
              />
              <div>
                <p className="text-[12px] font-medium text-on-surface-variant">Durasi</p>
                <p className="text-[14px] font-mono font-semibold text-on-surface tabular-nums">
                  {durationMinutes !== null ? `${durationMinutes} menit` : 'Tanpa batas'}
                </p>
              </div>
            </div>
          </div>

          {/* Drill Customization Controls (PRACTICE mode only) */}
          {isPractice && (
            <div className="space-y-4 rounded-lg border border-outline bg-canvas p-4">
              <QuestionCountSelector
                legend="Jumlah Soal"
                maxCount={practiceMaxCount}
                resetKey={`${target?.title ?? ''}:${target?.subject ?? ''}:${target?.topic ?? ''}`}
                disabled={starting || practiceMaxCount === 0}
                onChange={setSelectedLimit}
              />

              <PracticeOrderSelector
                value={shuffle}
                disabled={starting}
                onChange={setShuffle}
              />
            </div>
          )}

          {policy && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-on-surface">
                <ShieldCheck
                  className={`w-4 h-4 shrink-0 ${isPractice ? 'text-practice' : 'text-primary'}`}
                  aria-hidden="true"
                />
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
