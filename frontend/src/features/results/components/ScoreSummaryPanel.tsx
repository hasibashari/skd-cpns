import { Link } from 'react-router-dom';
import { ArrowDown, CheckCircle2, Home, XCircle } from 'lucide-react';
import { Card } from '../../../shared/components/Card';
import { ProgressBar } from '../../../shared/components/ProgressBar';
import { subjectFullName } from '../../../shared/constants/subjects';
import type { SessionSummary, SubjectCode } from '../../../shared/types/domain';
import { formatDateTimeId } from '../../../shared/utils/formatters';

interface ScoreSummaryPanelProps {
  session: SessionSummary;
  onJumpToReview?: () => void;
}

export function ScoreSummaryPanel({ session, onJumpToReview }: ScoreSummaryPanelProps) {
  const isSimulation = session.mode === 'SIMULATION';

  const allSubtestCards: {
    code: SubjectCode;
    score: number;
    max: number;
    threshold: number | null;
    count: number;
  }[] = [
    {
      code: 'TWK',
      score: session.scoreTwk,
      max: session.questionDistribution.TWK * 5,
      threshold: session.passingGrade?.TWK ?? null,
      count: session.questionDistribution.TWK,
    },
    {
      code: 'TIU',
      score: session.scoreTiu,
      max: session.questionDistribution.TIU * 5,
      threshold: session.passingGrade?.TIU ?? null,
      count: session.questionDistribution.TIU,
    },
    {
      code: 'TKP',
      score: session.scoreTkp,
      max: session.questionDistribution.TKP * 5,
      threshold: session.passingGrade?.TKP ?? null,
      count: session.questionDistribution.TKP,
    },
  ];
  const subtestCards = allSubtestCards.filter((c) => c.count > 0);
  const unansweredCount = Math.max(0, session.totalQuestions - session.answeredCount);

  return (
    <Card className="p-5 sm:p-7 space-y-6">
      <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xs text-ink-600 font-mono tabular-nums">
            {isSimulation ? 'Simulasi CAT Penuh · Jalur Umum' : 'Mode Latihan Terarah'} · Selesai{' '}
            {formatDateTimeId(session.finishedAt)}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink-900 tracking-tight">
            {session.title}
          </h1>
          <p className="text-sm text-ink-600 font-mono tabular-nums">
            Terjawab {session.answeredCount} dari {session.totalQuestions} soal · Kosong{' '}
            {unansweredCount} soal
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-2 shrink-0">
          <span className="text-xs font-medium text-ink-600">Total Skor Kumulatif</span>
          <div className="text-4xl sm:text-5xl font-bold text-ink-900 font-mono tabular-nums leading-none">
            {session.totalScore}
          </div>

          {isSimulation && session.isPassed !== null && (
            <div
              className={`mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${
                session.isPassed
                  ? 'bg-success-soft text-success border-success/30'
                  : 'bg-danger-soft text-danger border-danger/30'
              }`}
            >
              {session.isPassed ? (
                <>
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Memenuhi Ambang Batas</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Belum Memenuhi Ambang Batas</span>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Subtest breakdown */}
      <div
        className={`pt-6 border-t border-border grid gap-5 ${
          subtestCards.length === 1
            ? 'grid-cols-1 max-w-md'
            : subtestCards.length === 2
            ? 'grid-cols-1 sm:grid-cols-2'
            : 'grid-cols-1 sm:grid-cols-3'
        }`}
      >
        {subtestCards.map((card) => {
          const passedSubtest =
            card.threshold !== null ? card.score >= card.threshold : null;
          const barTone =
            passedSubtest === false
              ? 'danger'
              : passedSubtest === true
              ? 'success'
              : 'brand';

          return (
            <div key={card.code} className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-ink-900 font-mono">{card.code}</p>
                  <p className="text-xs text-ink-600">{subjectFullName(card.code)}</p>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <span className="text-2xl font-bold text-ink-900">{card.score}</span>
                  <span className="text-xs text-ink-600"> / {card.max}</span>
                </div>
              </div>

              <ProgressBar
                value={card.score}
                max={card.max}
                threshold={card.threshold}
                tone={barTone}
                label={`Skor ${card.code} ${card.score} dari ${card.max}`}
              />

              <div className="flex items-center justify-between text-xs">
                {card.threshold !== null ? (
                  <>
                    <span className="font-mono tabular-nums text-ink-600">
                      Ambang batas: {card.threshold}
                    </span>
                    <span
                      className={`font-semibold ${
                        passedSubtest ? 'text-success' : 'text-danger'
                      }`}
                    >
                      {passedSubtest ? 'Memenuhi' : 'Belum memenuhi'}
                    </span>
                  </>
                ) : (
                  <span className="font-mono tabular-nums text-ink-600">
                    {card.count} soal latihan
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Primary & Secondary CTAs */}
      <div className="pt-5 border-t border-border flex flex-col sm:flex-row sm:items-center gap-3">
        {onJumpToReview && (
          <button
            type="button"
            onClick={onJumpToReview}
            className="w-full sm:w-auto min-h-[48px] px-5 py-3 inline-flex items-center justify-center gap-2 text-sm sm:text-base font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-[12px] cursor-pointer whitespace-nowrap"
          >
            <span>Lihat Pembahasan</span>
            <ArrowDown className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        )}
        <Link
          to="/"
          className="w-full sm:w-auto min-h-[48px] px-5 py-3 inline-flex items-center justify-center gap-2 text-sm sm:text-base font-semibold text-ink-900 bg-surface border border-border hover:bg-canvas rounded-[12px] whitespace-nowrap"
        >
          <Home className="w-4 h-4 text-ink-600 shrink-0" aria-hidden="true" />
          <span>Kembali ke Beranda</span>
        </Link>
      </div>
    </Card>
  );
}
