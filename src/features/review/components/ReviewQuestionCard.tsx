import { CheckCircle2, MinusCircle, XCircle } from 'lucide-react';
import { Card } from '../../../shared/components/Card';
import { useReadingPreference } from '../../../shared/hooks/useReadingPreference';
import type { ReviewItem } from '../types/review.types';

export function ReviewQuestionCard({ item }: { item: ReviewItem }) {
  const { fontSize } = useReadingPreference();
  const isTkp = item.subject === 'TKP';

  const statusText = item.isUnanswered
    ? 'Kosong (Skor 0)'
    : isTkp
    ? `Poin ${item.earnedScore} / 5`
    : item.earnedScore === 5
    ? 'Benar (+5)'
    : 'Salah (0)';

  const isSuccess = !item.isUnanswered && item.earnedScore === 5;
  const isWarning = !item.isUnanswered && isTkp && item.earnedScore < 5;
  const isDanger = !item.isUnanswered && !isTkp && item.earnedScore === 0;

  const statusColor = item.isUnanswered
    ? 'text-ink-600'
    : isSuccess
    ? 'text-success'
    : isWarning
    ? 'text-warning'
    : 'text-danger';

  const bodyClass =
    fontSize === 'large'
      ? 'text-[17px] leading-[1.7]'
      : 'text-[15px] sm:text-base leading-[1.65]';

  return (
    <Card
      id={`review-soal-${item.number}`}
      className="scroll-mt-24 p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-border">
        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-ink-600">
          <span className="font-bold text-ink-900 font-mono tabular-nums">No. {item.number}</span>
          <span aria-hidden="true">·</span>
          <span className="font-bold text-brand-700 font-mono">{item.subject}</span>
          <span aria-hidden="true">·</span>
          <span>{item.topic}</span>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold font-mono tabular-nums ${statusColor}`}
        >
          {isSuccess && <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />}
          {isDanger && <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />}
          {item.isUnanswered && <MinusCircle className="w-4 h-4 shrink-0" aria-hidden="true" />}
          <span>{statusText}</span>
        </span>
      </div>

      {item.assetPath && (
        <div className="bg-surface border border-border rounded-xl p-3 flex justify-center">
          <img
            src={item.assetPath}
            alt={`Ilustrasi soal nomor ${item.number}`}
            referrerPolicy="no-referrer"
            className="max-w-full h-auto max-h-72 object-contain"
          />
        </div>
      )}

      <p className={`${bodyClass} text-ink-900 max-w-[75ch] whitespace-pre-line`}>
        {item.content}
      </p>

      <div className="space-y-2.5">
        {item.options.map((opt) => {
          const isUserChoice = item.selectedOptionId === opt.id;
          const isBest = opt.score === 5;

          let rowStyle = 'border-border bg-surface';
          if (isBest) {
            rowStyle = 'border-success/40 bg-success-soft/55';
          } else if (isUserChoice && !isTkp) {
            rowStyle = 'border-danger/40 bg-danger-soft/55';
          } else if (isUserChoice && isTkp) {
            rowStyle = 'border-brand-600/40 bg-brand-50/70';
          }

          return (
            <div
              key={opt.id}
              className={`p-3.5 rounded-xl border flex items-start justify-between gap-3 ${rowStyle}`}
            >
              <div className="flex items-start gap-2.5 text-sm sm:text-[15px] text-ink-900">
                <span className="font-mono font-bold text-ink-900 shrink-0">
                  {opt.optionKey}.
                </span>
                <div>
                  <span className="leading-relaxed">{opt.content}</span>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                    {isUserChoice && (
                      <span className="font-semibold text-brand-700">Jawaban Anda</span>
                    )}
                    {isUserChoice && isBest && <span aria-hidden="true">·</span>}
                    {!isTkp && isBest && (
                      <span className="font-semibold text-success">Kunci Jawaban (Skor 5)</span>
                    )}
                    {isTkp && isBest && (
                      <span className="font-semibold text-success">Opsi Tertinggi</span>
                    )}
                  </div>
                </div>
              </div>

              {isTkp && (
                <span className="font-mono tabular-nums text-xs font-bold text-ink-900 shrink-0">
                  Poin {opt.score}
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="pt-4 border-t border-border">
        <p className="text-xs font-semibold text-ink-600">Pembahasan</p>
        <p className="mt-1.5 text-sm sm:text-[15px] text-ink-900 leading-relaxed max-w-[75ch]">
          {item.explanation}
        </p>
      </div>
    </Card>
  );
}
