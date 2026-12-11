import { Card } from '../../../shared/components/Card';
import { SkeletonBlock } from '../../../shared/components/Skeleton';
import type { SessionSummary } from '../../../shared/types/domain';

interface ProgressSummaryProps {
  sessions: SessionSummary[];
  loading: boolean;
}

/**
 * Displays ONLY honest metrics derived from actual backend session history.
 * Never fabricates streaks, estimated readiness percentages, or synthetic numbers.
 */
export function ProgressSummary({ sessions, loading }: ProgressSummaryProps) {
  if (loading) {
    return (
      <Card className="p-5 sm:p-6 space-y-4">
        <SkeletonBlock className="h-4 w-36" />
        <div className="space-y-3">
          <SkeletonBlock className="h-12 w-full" />
          <SkeletonBlock className="h-12 w-full" />
          <SkeletonBlock className="h-12 w-full" />
        </div>
      </Card>
    );
  }

  const finishedSessions = sessions.filter((s) => s.status === 'FINISHED');
  const finishedSimulations = finishedSessions.filter((s) => s.mode === 'SIMULATION');
  const bestSimulationScore =
    finishedSimulations.length > 0
      ? Math.max(...finishedSimulations.map((s) => s.totalScore))
      : null;
  const passedCount = finishedSimulations.filter((s) => s.isPassed === true).length;
  const totalAnswered = finishedSessions.reduce((acc, s) => acc + s.answeredCount, 0);

  return (
    <Card className="p-5 sm:p-6 flex flex-col justify-between gap-4">
      <div>
        <h2 className="text-base font-bold text-ink-900">Ringkasan Progres Anda</h2>
        <p className="mt-1 text-xs text-ink-600">
          {finishedSessions.length > 0
            ? 'Dihitung langsung dari riwayat sesi yang tersimpan.'
            : 'Belum ada sesi selesai. Mulai simulasi atau latihan pertama Anda.'}
        </p>
      </div>

      <dl className="divide-y divide-border">
        <div className="py-3 flex items-baseline justify-between gap-3">
          <dt className="text-xs sm:text-sm text-ink-600">Sesi Selesai</dt>
          <dd className="text-lg font-bold text-ink-900 font-mono tabular-nums">
            {finishedSessions.length}
          </dd>
        </div>

        <div className="py-3 flex items-baseline justify-between gap-3">
          <dt className="text-xs sm:text-sm text-ink-600">Skor Simulasi Tertinggi</dt>
          <dd className="text-lg font-bold text-ink-900 font-mono tabular-nums">
            {bestSimulationScore !== null ? bestSimulationScore : '—'}
          </dd>
        </div>

        <div className="py-3 flex items-baseline justify-between gap-3">
          <dt className="text-xs sm:text-sm text-ink-600">Simulasi Lulus PG</dt>
          <dd className="text-lg font-bold text-ink-900 font-mono tabular-nums">
            {finishedSimulations.length > 0
              ? `${passedCount}/${finishedSimulations.length}`
              : '—'}
          </dd>
        </div>

        <div className="pt-3 flex items-baseline justify-between gap-3">
          <dt className="text-xs sm:text-sm text-ink-600">Total Soal Dijawab</dt>
          <dd className="text-lg font-bold text-ink-900 font-mono tabular-nums">
            {totalAnswered}
          </dd>
        </div>
      </dl>
    </Card>
  );
}
