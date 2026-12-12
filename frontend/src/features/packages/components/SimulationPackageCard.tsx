import { ArrowRight } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import type { PackageItem } from '../types/packages.types';

export interface PackageAttemptStats {
  attemptCount: number;
  bestScore: number | null;
  hasPassed: boolean;
  inProgressSessionId: string | null;
}

interface SimulationPackageCardProps {
  pkg: PackageItem;
  stats?: PackageAttemptStats;
  onSelect: (pkg: PackageItem) => void;
  onResume?: (sessionId: string) => void;
}

export function SimulationPackageCard({
  pkg,
  stats,
  onSelect,
  onResume,
}: SimulationPackageCardProps) {
  const isResumable = Boolean(stats?.inProgressSessionId && onResume);
  const hasAttempts = (stats?.attemptCount ?? 0) > 0;

  return (
    <article className="rounded-xl border border-outline bg-surface px-4 sm:px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
      <div className="min-w-0">
        <h2 className="text-[16px] sm:text-[17px] leading-[22px] sm:leading-[24px] font-semibold text-on-surface truncate">
          {pkg.title}
        </h2>
        {stats?.inProgressSessionId ? (
          <p className="mt-0.5 text-[12px] leading-[16px] font-medium text-warning">
            Sedang berlangsung
          </p>
        ) : hasAttempts && stats?.bestScore !== null && stats?.bestScore !== undefined ? (
          <p className="mt-0.5 font-mono text-[12px] leading-[16px] text-on-surface-variant tabular-nums">
            Skor terbaik {stats.bestScore} · {stats.hasPassed ? 'Lulus PG' : `${stats.attemptCount}× coba`}
          </p>
        ) : null}
      </div>

      {isResumable && stats?.inProgressSessionId ? (
        <Button
          variant="exam"
          size="md"
          onClick={() => onResume?.(stats.inProgressSessionId!)}
          className="w-full sm:w-auto shrink-0"
        >
          <span>Lanjutkan</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </Button>
      ) : (
        <Button
          variant="exam"
          size="md"
          onClick={() => onSelect(pkg)}
          className="w-full sm:w-auto shrink-0"
        >
          <span>{hasAttempts ? 'Ulangi' : 'Mulai'}</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </Button>
      )}
    </article>
  );
}
