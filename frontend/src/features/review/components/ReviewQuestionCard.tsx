import { useState } from 'react';
import { CheckCircle2, MinusCircle, XCircle } from 'lucide-react';
import { useReadingPreference } from '../../../shared/hooks/useReadingPreference';
import type { ReviewItem } from '../types/review.types';

export function ReviewQuestionCard({ item }: { item: ReviewItem }) {
  const [imageBroken, setImageBroken] = useState(false);
  const { fontSize } = useReadingPreference();
  const isTkp = item.subject === 'TKP';

  const userOption = item.options.find((opt) => opt.id === item.selectedOptionId) ?? null;
  const bestOption = item.options.find((opt) => opt.score === item.maxScore) ?? null;

  const isCorrect = !item.isUnanswered && item.earnedScore === item.maxScore;
  const isPartialTkp = !item.isUnanswered && isTkp && item.earnedScore < item.maxScore;

  const statusTextClass = item.isUnanswered
    ? 'text-on-surface-variant'
    : isCorrect
      ? 'text-success'
      : isPartialTkp
        ? 'text-warning'
        : 'text-error';

  const statusLabel = item.isUnanswered
    ? 'Kosong'
    : isTkp
      ? `Poin ${item.earnedScore}`
      : isCorrect
        ? 'Benar'
        : 'Salah';

  const userBoxClass = item.isUnanswered
    ? 'border-outline bg-canvas'
    : isCorrect
      ? 'border-success bg-success-tint'
      : isPartialTkp
        ? 'border-warning bg-warning-tint'
        : 'border-error bg-error-tint';

  const userLabelClass = item.isUnanswered
    ? 'text-on-surface-variant'
    : isCorrect
      ? 'text-on-success-tint'
      : isPartialTkp
        ? 'text-on-warning-tint'
        : 'text-on-error-tint';

  const bodyClass =
    fontSize === 'large'
      ? 'text-[17px] leading-[27px]'
      : 'text-[15px] leading-[22px]';

  return (
    <article
      id={`review-soal-${item.number}`}
      className="scroll-mt-8 rounded-lg border border-outline bg-surface p-4 sm:p-6 flex flex-col gap-3.5 sm:gap-4 [content-visibility:auto] [contain-intrinsic-size:auto_320px]"
    >
      {/* Top Row: Structured Question Header + Unboxed Icon+Text Status */}
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-outline">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[13px] leading-[18px] font-semibold text-on-surface tabular-nums">
            Soal {item.number}
          </span>
          <span className="h-3.5 w-px bg-outline" aria-hidden="true" />
          <span className="font-mono text-[12px] leading-[16px] font-medium text-on-surface-variant">
            {item.subject}
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 text-[12px] leading-[16px] font-semibold whitespace-nowrap ${statusTextClass}`}
        >
          {item.isUnanswered ? (
            <MinusCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          ) : isCorrect ? (
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          ) : isPartialTkp ? (
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{statusLabel}</span>
        </span>
      </div>

      {/* Optional Figural Image */}
      {item.assetPath && (
        <div className="rounded-lg border border-outline bg-canvas/50 p-3 flex justify-center">
          {imageBroken ? (
            <div className="py-6 px-4 text-center text-[13px] text-on-surface-variant">
              Ilustrasi figural gagal dimuat ({item.topic}).
            </div>
          ) : (
            <img
              src={item.assetPath}
              alt={`Ilustrasi soal nomor ${item.number}`}
              referrerPolicy="no-referrer"
              onError={() => setImageBroken(true)}
              className="max-w-full h-auto max-h-72 object-contain"
            />
          )}
        </div>
      )}

      {/* Question Text */}
      <p className={`${bodyClass} text-on-surface text-pretty whitespace-pre-line`}>
        {item.content}
      </p>

      {/* Answer Comparison Boxes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className={`rounded-lg border px-3 sm:px-4 py-2.5 ${userBoxClass}`}>
          <span className={`text-[12px] leading-[16px] font-semibold block ${userLabelClass}`}>
            Jawaban Anda{isTkp && userOption ? ` (Poin ${userOption.score})` : ''}
          </span>
          <span className="text-[14px] leading-[20px] text-on-surface">
            {userOption ? `${userOption.optionKey}. ${userOption.content}` : 'Tidak dijawab'}
          </span>
        </div>

        {bestOption && (
          <div className="rounded-lg border border-success bg-success-tint px-3 sm:px-4 py-2.5">
            <span className="text-[12px] leading-[16px] font-semibold text-on-success-tint block">
              {isTkp ? 'Opsi Tertinggi (Poin 5)' : 'Kunci Jawaban'}
            </span>
            <span className="text-[14px] leading-[20px] text-on-surface">
              {bestOption.optionKey}. {bestOption.content}
            </span>
          </div>
        )}
      </div>

      {/* Optional TKP Option Weights Disclosure */}
      {isTkp && (
        <details className="rounded-lg border border-outline bg-surface px-3 sm:px-4 py-2.5 text-[13px] leading-[18px]">
          <summary className="cursor-pointer font-medium text-on-surface-variant hover:text-on-surface select-none">
            Lihat bobot poin semua opsi (A–E)
          </summary>
          <div className="mt-2.5 pt-2.5 border-t border-outline flex flex-col gap-1.5">
            {item.options.map((opt) => (
              <div
                key={opt.id}
                className="flex items-start justify-between gap-3 text-on-surface"
              >
                <span className="text-[13px] leading-[19px]">
                  <strong className="font-mono">{opt.optionKey}.</strong> {opt.content}
                </span>
                <span className="font-mono text-[12px] font-semibold text-on-surface-variant tabular-nums shrink-0">
                  Poin {opt.score}
                </span>
              </div>
            ))}
          </div>
        </details>
      )}

      {/* Pembahasan Box */}
      <div className="rounded-lg bg-canvas p-3.5 sm:p-4 flex flex-col gap-1">
        <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
          Pembahasan
        </span>
        <p className="text-[14px] leading-[21px] text-on-surface-variant text-pretty whitespace-pre-line">
          {item.explanation}
        </p>
      </div>
    </article>
  );
}
