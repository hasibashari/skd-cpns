import { useState } from 'react';
import { AlertCircle, Check, CloudOff, Flag, Loader2 } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { useReadingPreference } from '../../../shared/hooks/useReadingPreference';
import type { ActiveQuestion } from '../types/exam.types';

interface QuestionViewProps {
  question: ActiveQuestion;
  displayNumber?: number;
  displayTotal?: number;
  totalQuestions: number;
  currentIndex: number;
  draftOptionId: number | null;
  savedOptionId: number | null;
  isFlagged: boolean;
  saving: boolean;
  saveError: string | null;
  lastSavedNotice: string | null;
  onSelectOption: (optionId: number) => void;
  onRetrySave: () => void;
  onToggleFlag: () => void;
  onPrev: () => void;
  onSaveAndContinue: () => void;
}

export function QuestionView({
  question,
  displayNumber,
  displayTotal,
  totalQuestions,
  currentIndex,
  draftOptionId,
  savedOptionId,
  isFlagged,
  saving,
  saveError,
  lastSavedNotice,
  onSelectOption,
  onRetrySave,
  onToggleFlag,
  onPrev,
  onSaveAndContinue,
}: QuestionViewProps) {
  const [brokenAssetIds, setBrokenAssetIds] = useState<Record<number, boolean>>({});
  const { fontSize } = useReadingPreference();

  const isConfirmedSaved = draftOptionId !== null && draftOptionId === savedOptionId && !saveError;
  const questionTextClass =
    fontSize === 'large'
      ? 'text-[19px] leading-[32px]'
      : 'text-[17px] leading-[29px]';
  const optionTextClass =
    fontSize === 'large'
      ? 'text-[16.5px] leading-[26px]'
      : 'text-[15px] leading-[22px]';

  const shownNumber = displayNumber ?? question.number;
  const shownTotal = displayTotal ?? totalQuestions;

  return (
    <section
      aria-label={`${question.subject} soal nomor ${shownNumber}`}
      className="lg:col-span-8 flex justify-center"
    >
      <article className="w-full max-w-[720px] rounded-lg border border-outline bg-surface p-4 sm:p-8 flex flex-col gap-5 sm:gap-6">
        {/* Structured Exam Sheet Strip */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 pb-3 sm:pb-4 border-b border-outline">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-mono text-[13px] sm:text-[14px] leading-[20px] font-semibold text-on-surface tabular-nums whitespace-nowrap">
              Soal {shownNumber} / {shownTotal}
            </span>
            <span className="h-3.5 w-px bg-outline shrink-0" aria-hidden="true" />
            <span className="font-mono text-[12px] sm:text-[13px] leading-[18px] font-medium text-on-surface-variant whitespace-nowrap">
              {question.subject}
            </span>
          </div>

          <div className="flex items-center gap-1.5 shrink-0" role="status">
            {saving ? (
              <>
                <Loader2 className="w-3.5 h-3.5 text-primary animate-spin shrink-0" aria-hidden="true" />
                <span className="text-[12px] leading-[16px] font-medium text-primary">
                  Menyimpan...
                </span>
              </>
            ) : saveError ? (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-error shrink-0" aria-hidden="true" />
                <span className="text-[12px] leading-[16px] font-medium text-error">
                  Belum tersimpan
                </span>
              </>
            ) : isConfirmedSaved ? (
              <>
                <Check className="w-3.5 h-3.5 text-success shrink-0" strokeWidth={2.5} aria-hidden="true" />
                <span className="text-[12px] leading-[16px] font-medium text-success">
                  Tersimpan
                </span>
              </>
            ) : (
              <span className="text-[12px] leading-[16px] font-medium text-on-surface-variant">
                Belum dijawab
              </span>
            )}
          </div>
        </div>

        {/* Optional Figural Illustration */}
        {question.assetPath && (
          <div className="rounded-lg border border-outline bg-canvas/50 p-3 sm:p-4 flex justify-center">
            {brokenAssetIds[question.id] ? (
              <div className="py-8 px-4 text-center text-[14px] text-on-surface-variant">
                Ilustrasi figural gagal dimuat ({question.topic}).
              </div>
            ) : (
              <img
                src={question.assetPath}
                alt={`Ilustrasi soal ${question.topic} nomor ${question.number}`}
                referrerPolicy="no-referrer"
                onError={() =>
                  setBrokenAssetIds((prev) => ({ ...prev, [question.id]: true }))
                }
                className="max-w-full h-auto max-h-80 object-contain"
              />
            )}
          </div>
        )}

        {/* Question Text */}
        <p className={`${questionTextClass} text-on-surface text-pretty whitespace-pre-line`}>
          {question.content}
        </p>

        {/* Native Radio Group (A-E): full keyboard arrow navigation + roving tabIndex */}
        <fieldset className="flex flex-col gap-2.5 border-0 p-0 m-0">
          <legend className="sr-only">
            Pilihan jawaban soal nomor {question.number}
          </legend>
          {question.options.map((opt) => {
            const isSelected = draftOptionId === opt.id;
            return (
              <label
                key={opt.id}
                className={`relative w-full text-left rounded-lg border px-3 sm:px-4 py-3 sm:py-3.5 flex items-start gap-3 transition-colors duration-100 ease-out cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary has-[:focus-visible]:outline-offset-2 ${
                  isSelected
                    ? 'border-primary bg-primary-tint ring-1 ring-primary/20'
                    : 'border-outline bg-surface hover:border-on-surface-variant/40 hover:bg-canvas'
                }`}
              >
                <input
                  type="radio"
                  name={`exam-question-${question.id}`}
                  value={opt.id}
                  checked={isSelected}
                  onChange={() => onSelectOption(opt.id)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`w-7 h-7 rounded-md font-mono text-[13px] leading-none font-semibold inline-flex items-center justify-center shrink-0 mt-0.5 transition-colors duration-100 ease-out ${
                    isSelected
                      ? 'bg-primary text-on-primary'
                      : 'border border-outline bg-canvas text-on-surface-variant'
                  }`}
                >
                  {opt.optionKey}
                </span>
                <span className={`${optionTextClass} text-on-surface flex-1 pt-0.5`}>
                  {opt.content}
                </span>
                {isSelected && (
                  <Check
                    className="w-4 h-4 text-primary shrink-0 mt-1.5"
                    strokeWidth={2.5}
                    aria-hidden="true"
                  />
                )}
              </label>
            );
          })}
        </fieldset>

        {/* Save Error Banner with Explicit Retry */}
        {saveError && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-error-tint border border-error flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5"
          >
            <div className="flex items-start gap-2 text-[13px] leading-[18px] text-on-error-tint">
              <CloudOff className="w-4 h-4 shrink-0 mt-0.5 text-error" aria-hidden="true" />
              <span>{saveError}</span>
            </div>
            {draftOptionId !== null && (
              <Button
                variant="danger"
                size="sm"
                onClick={onRetrySave}
                disabled={saving}
                className="self-start sm:self-center"
              >
                Simpan Ulang
              </Button>
            )}
          </div>
        )}

        {lastSavedNotice && !saveError && (
          <p role="status" className="text-[12px] leading-[16px] font-medium text-success">
            {lastSavedNotice}
          </p>
        )}

        {/* Bottom Action Bar */}
        <footer className="pt-4 border-t border-outline flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
          <div className="flex items-center justify-between sm:justify-start gap-2">
            <button
              type="button"
              onClick={onToggleFlag}
              aria-pressed={isFlagged}
              className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[42px] rounded-lg border px-3 sm:px-4 py-2 text-[13px] sm:text-[14px] leading-[18px] sm:leading-[20px] font-semibold transition-colors duration-100 ease-out cursor-pointer whitespace-nowrap ${
                isFlagged
                  ? 'border-warning bg-warning-tint text-on-warning-tint'
                  : 'border-outline bg-surface text-on-surface-variant hover:bg-canvas hover:text-on-surface'
              }`}
            >
              <Flag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Ragu-ragu</span>
            </button>

            <button
              type="button"
              onClick={onPrev}
              disabled={currentIndex === 0}
              className="sm:hidden inline-flex items-center justify-center min-h-[42px] rounded-lg border border-outline bg-surface text-on-surface px-3.5 py-2 text-[14px] leading-[20px] font-semibold hover:bg-canvas disabled:opacity-45 disabled:cursor-not-allowed transition-colors duration-100 ease-out cursor-pointer"
            >
              Sebelumnya
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPrev}
              disabled={currentIndex === 0}
              className="hidden sm:inline-flex items-center justify-center min-h-[42px] rounded-lg border border-outline bg-surface text-on-surface px-4 py-2 text-[14px] leading-[20px] font-semibold hover:bg-canvas disabled:opacity-45 disabled:cursor-not-allowed transition-colors duration-100 ease-out cursor-pointer"
            >
              Sebelumnya
            </button>

            <Button
              variant={draftOptionId !== null ? 'primary' : 'secondary'}
              size="md"
              loading={saving}
              disabled={draftOptionId === null && currentIndex >= totalQuestions - 1}
              onClick={onSaveAndContinue}
              className="w-full sm:w-auto"
            >
              {draftOptionId !== null
                ? currentIndex < totalQuestions - 1
                  ? 'Simpan & Lanjutkan'
                  : 'Simpan Jawaban'
                : 'Lewatkan'}
            </Button>
          </div>
        </footer>
      </article>
    </section>
  );
}
