import { ProgressBar } from '../../../shared/components/ProgressBar';
import type { SessionSummary, SubjectCode } from '../../../shared/types/domain';

interface ScoreSummaryPanelProps {
  session: SessionSummary;
}

export function ScoreSummaryPanel({ session }: ScoreSummaryPanelProps) {
  const isSimulation = session.mode === 'SIMULATION';

  const allSubtestBars: {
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

  const subtestBars = allSubtestBars.filter((item) => item.count > 0);

  return (
    <section
      aria-label="Ringkasan skor"
      className="rounded-xl border border-outline bg-surface p-4 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-center"
    >
      {/* Left: Title + Big Mono Score + Status Pill */}
      <div className="md:col-span-5 flex md:flex-col items-center md:items-start justify-between gap-2 pb-4 md:pb-0 md:pr-6 border-b md:border-b-0 md:border-r border-outline">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="text-[14px] leading-[20px] text-on-surface-variant truncate">
            {session.title}
          </span>
          <span className="font-mono text-[32px] md:text-[40px] leading-[40px] md:leading-[48px] tracking-[-0.5px] font-semibold text-on-surface tabular-nums">
            {session.totalScore}
          </span>
        </div>

        {isSimulation && session.isPassed !== null ? (
          <span
            role="status"
            className={`inline-flex items-center rounded-full px-3 py-1 text-[12px] md:text-[13px] leading-[16px] md:leading-[18px] font-medium shrink-0 ${
              session.isPassed
                ? 'bg-success-tint text-on-success-tint'
                : 'bg-error-tint text-on-error-tint'
            }`}
          >
            {session.isPassed ? 'Lulus Ambang Batas' : 'Belum Lulus Ambang Batas'}
          </span>
        ) : (
          <span
            role="status"
            className="inline-flex items-center rounded-full bg-primary-tint text-on-primary-tint px-3 py-1 text-[12px] md:text-[13px] leading-[16px] md:leading-[18px] font-medium shrink-0"
          >
            Selesai · {session.answeredCount}/{session.totalQuestions}
          </span>
        )}
      </div>

      {/* Right: Minimal Horizontal Progress Bars */}
      <div className="md:col-span-7 flex flex-col gap-3 sm:gap-4">
        {subtestBars.map((bar) => {
          const passedSubtest = bar.threshold !== null ? bar.score >= bar.threshold : null;
          const tone =
            passedSubtest === false
              ? 'danger'
              : passedSubtest === true
                ? 'success'
                : 'brand';

          return (
            <div key={bar.code} className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <span className="text-[13px] md:text-[14px] leading-[18px] md:leading-[20px] font-semibold text-on-surface">
                    {bar.code}
                  </span>
                  {bar.threshold !== null && (
                    <span className="font-mono text-[12px] leading-[16px] text-on-surface-variant tabular-nums">
                      Ambang batas {bar.threshold}
                    </span>
                  )}
                  {passedSubtest !== null && (
                    <span
                      className={`text-[12px] leading-[16px] font-medium ${
                        passedSubtest ? 'text-success' : 'text-error'
                      }`}
                    >
                      {passedSubtest ? 'Memenuhi' : 'Belum memenuhi'}
                    </span>
                  )}
                </div>

                <div className="flex items-baseline gap-1 font-mono tabular-nums">
                  <span className="text-[14px] leading-[20px] font-semibold text-on-surface">
                    {bar.score}
                  </span>
                  <span className="text-[12px] leading-[16px] text-on-surface-variant">
                    / {bar.max}
                  </span>
                </div>
              </div>

              <ProgressBar
                value={bar.score}
                max={bar.max}
                threshold={bar.threshold}
                tone={tone}
                label={`Skor ${bar.code} ${bar.score} dari ${bar.max}${
                  bar.threshold !== null ? `, ambang batas ${bar.threshold}` : ''
                }`}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
