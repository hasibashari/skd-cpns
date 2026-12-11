import { useReadingPreference } from '../../../shared/hooks/useReadingPreference';
import type { ReviewItem } from '../types/review.types';

export function ReviewQuestionCard({ item }: { item: ReviewItem }) {
  const { fontSize } = useReadingPreference();
  const isTkp = item.subject === 'TKP';

  const userOption = item.options.find((opt) => opt.id === item.selectedOptionId) ?? null;
  const bestOption = item.options.find((opt) => opt.score === item.maxScore) ?? null;

  const isCorrect = !item.isUnanswered && item.earnedScore === item.maxScore;
  const isPartialTkp = !item.isUnanswered && isTkp && item.earnedScore < item.maxScore;

  const badgeClass = item.isUnanswered
    ? 'bg-canvas text-on-surface-variant'
    : isCorrect
      ? 'bg-success-tint text-on-success-tint'
      : isPartialTkp
        ? 'bg-warning-tint text-on-warning-tint'
        : 'bg-error-tint text-on-error-tint';

  const badgeLabel = item.isUnanswered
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
      className="scroll-mt-8 rounded-xl border border-outline bg-surface p-4 sm:p-6 flex flex-col gap-3 sm:gap-4"
    >
      {/* Top Row: Soal Number + Status Pill */}
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[12px] leading-[16px] font-medium text-on-surface-variant tabular-nums">
          Soal {item.number} · {item.subject}
        </span>

        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[12px] leading-[16px] font-medium ${badgeClass}`}
        >
          {badgeLabel}
        </span>
      </div>

      {/* Optional Figural Image */}
      {item.assetPath && (
        <div className="rounded-lg border border-outline bg-canvas/50 p-3 flex justify-center">
          <img
            src={item.assetPath}
            alt={`Ilustrasi soal nomor ${item.number}`}
            referrerPolicy="no-referrer"
            className="max-w-full h-auto max-h-72 object-contain"
          />
        </div>
      )}

      {/* Question Text */}
      <p className={`${bodyClass} text-on-surface text-pretty whitespace-pre-line`}>
        {item.content}
      </p>

      {/* Answer Comparison Boxes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div className={`rounded-lg border px-3 sm:px-4 py-2 sm:py-2.5 ${userBoxClass}`}>
          <span className={`text-[12px] leading-[16px] font-medium block ${userLabelClass}`}>
            Jawaban Anda{isTkp && userOption ? ` (Poin ${userOption.score})` : ''}
          </span>
          <span className="text-[14px] leading-[20px] text-on-surface">
            {userOption ? `${userOption.optionKey}. ${userOption.content}` : 'Tidak dijawab'}
          </span>
        </div>

        {bestOption && (
          <div className="rounded-lg border border-success bg-success-tint px-3 sm:px-4 py-2 sm:py-2.5">
            <span className="text-[12px] leading-[16px] font-medium text-on-success-tint block">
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
      <div className="rounded-lg bg-canvas p-3 sm:p-4 flex flex-col gap-1">
        <span className="text-[13px] leading-[18px] font-medium text-on-surface">
          Pembahasan
        </span>
        <p className="text-[14px] leading-[20px] text-on-surface-variant text-pretty whitespace-pre-line">
          {item.explanation}
        </p>
      </div>
    </article>
  );
}
