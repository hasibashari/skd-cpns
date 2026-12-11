import { useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CloudOff,
  Flag,
  Loader2,
} from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { useReadingPreference } from '../../../shared/hooks/useReadingPreference';
import type { ActiveQuestion } from '../types/exam.types';

interface QuestionViewProps {
  question: ActiveQuestion;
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
  onSkip: () => void;
  onSaveAndContinue: () => void;
}

export function QuestionView({
  question,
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
  onSkip,
  onSaveAndContinue,
}: QuestionViewProps) {
  const [brokenAssetIds, setBrokenAssetIds] = useState<Record<number, boolean>>({});
  const { fontSize } = useReadingPreference();

  const isConfirmedSaved = draftOptionId !== null && draftOptionId === savedOptionId && !saveError;
  const questionTextClass =
    fontSize === 'large'
      ? 'text-[18px] sm:text-[19px] leading-[1.72]'
      : 'text-base sm:text-[16.5px] leading-[1.65]';
  const optionTextClass =
    fontSize === 'large'
      ? 'text-[16.5px] sm:text-[17.5px] leading-[1.6]'
      : 'text-[15px] sm:text-base leading-[1.55]';

  return (
    <section
      aria-label={`Soal nomor ${question.number}`}
      className="lg:col-span-8 bg-surface border border-border rounded-xl p-4 sm:p-6 md:p-7 flex flex-col justify-between"
    >
      <div>
        {/* Question Header Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-border">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-ink-600">
            <span className="font-bold text-ink-900 font-mono tabular-nums">
              Soal {question.number} / {totalQuestions}
            </span>
            <span className="text-border" aria-hidden="true">
              |
            </span>
            <span className="font-bold text-brand-700 font-mono">{question.subject}</span>
            <span className="text-ink-600">{question.topic}</span>
          </div>

          {/* Live sync state indicator (honest, reflects actual server confirmation) */}
          <div className="flex items-center gap-1.5 text-xs font-semibold" role="status">
            {saving ? (
              <span className="inline-flex items-center gap-1.5 text-brand-700">
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
                <span>Menyimpan...</span>
              </span>
            ) : saveError ? (
              <span className="inline-flex items-center gap-1.5 text-danger">
                <CloudOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Belum tersimpan</span>
              </span>
            ) : isConfirmedSaved ? (
              <span className="inline-flex items-center gap-1.5 text-success">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Tersimpan otomatis</span>
              </span>
            ) : (
              <span className="text-ink-600">Belum dijawab</span>
            )}
          </div>
        </div>

        {/* Question Body & Media */}
        <div className="mt-5 space-y-5">
          {question.assetPath && (
            <div className="bg-surface border border-border rounded-lg p-3 sm:p-4 flex justify-center">
              {brokenAssetIds[question.id] ? (
                <div className="py-8 px-4 text-center text-sm text-ink-600">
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

          <p className={`${questionTextClass} text-ink-900 max-w-[75ch] whitespace-pre-line`}>
            {question.content}
          </p>

          {/* Selectable Answer Option Cards */}
          <fieldset className="space-y-2.5 pt-1">
            <legend className="sr-only">
              Pilihan jawaban soal nomor {question.number}
            </legend>
            {question.options.map((opt) => {
              const isSelected = draftOptionId === opt.id;
              const isSavedOption = savedOptionId === opt.id;
              return (
                <label
                  key={opt.id}
                  className={`flex items-start gap-3.5 p-3.5 sm:p-4 rounded-xl border cursor-pointer min-h-[52px] ${
                    isSelected
                      ? 'border-brand-600 bg-brand-50/80 ring-1 ring-brand-600/20'
                      : 'border-border bg-surface hover:bg-canvas'
                  }`}
                >
                  <input
                    type="radio"
                    name={`question-${question.id}`}
                    value={opt.id}
                    checked={isSelected}
                    onChange={() => onSelectOption(opt.id)}
                    className="mt-1 h-4 w-4 accent-brand-600 shrink-0"
                  />
                  <span className="font-mono font-bold text-sm text-ink-900 mt-0.5 shrink-0">
                    {opt.optionKey}.
                  </span>
                  <span className={`${optionTextClass} text-ink-900 flex-1`}>
                    <span>{opt.content}</span>
                    {isSavedOption && isSelected && !saveError && (
                      <span className="ml-2 text-xs font-semibold text-success whitespace-nowrap">
                        (Tersimpan)
                      </span>
                    )}
                    {isSelected && !isSavedOption && !saving && saveError && (
                      <span className="ml-2 text-xs font-semibold text-danger whitespace-nowrap">
                        (Gagal simpan)
                      </span>
                    )}
                  </span>
                </label>
              );
            })}
          </fieldset>

          {/* Save Error Banner with explicit Retry */}
          {saveError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-danger-soft border border-danger/25 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
            >
              <div className="flex items-start gap-2.5 text-sm text-danger">
                <CloudOff className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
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
                  Coba Simpan Ulang
                </Button>
              )}
            </div>
          )}

          {lastSavedNotice && !saveError && (
            <div
              role="status"
              className="p-3 rounded-xl bg-success-soft border border-success/20 flex items-center gap-2 text-sm text-success"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{lastSavedNotice}</span>
            </div>
          )}
        </div>
      </div>

      {/* Exam Action Bar with Ragu-ragu toggle */}
      <div className="mt-7 pt-5 border-t border-border flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="md"
              onClick={onPrev}
              disabled={currentIndex === 0}
            >
              <ChevronLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Sebelumnya</span>
            </Button>
            <Button variant="secondary" size="md" onClick={onSkip}>
              <span>Lewatkan</span>
              <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </Button>
          </div>

          <button
            type="button"
            onClick={onToggleFlag}
            aria-pressed={isFlagged}
            className={`min-h-[44px] px-3.5 py-2 inline-flex items-center justify-center gap-2 text-sm font-semibold rounded-[12px] border cursor-pointer whitespace-nowrap ${
              isFlagged
                ? 'bg-warning-soft text-warning border-warning/50'
                : 'bg-surface text-ink-600 border-border hover:bg-canvas hover:text-ink-900'
            }`}
          >
            <Flag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isFlagged ? 'Ditandai Ragu-ragu' : 'Ragu-ragu'}</span>
          </button>
        </div>

        <Button
          variant="primary"
          size="lg"
          fullWidth
          loading={saving}
          onClick={onSaveAndContinue}
        >
          {saving
            ? 'Menyimpan Jawaban...'
            : currentIndex < totalQuestions - 1
            ? 'Simpan & Soal Berikutnya'
            : 'Simpan Jawaban Terakhir'}
        </Button>
      </div>
    </section>
  );
}
