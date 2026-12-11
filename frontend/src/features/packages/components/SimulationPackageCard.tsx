import { ArrowRight } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import type { PolicyConfig } from '../../../shared/types/domain';
import type { PackageItem } from '../types/packages.types';

interface SimulationPackageCardProps {
  pkg: PackageItem;
  policy: PolicyConfig | null;
  onSelect: (pkg: PackageItem) => void;
}

export function SimulationPackageCard({
  pkg,
  policy,
  onSelect,
}: SimulationPackageCardProps) {
  const durationMinutes = pkg.durationSeconds ? Math.round(pkg.durationSeconds / 60) : null;

  return (
    <article className="rounded-xl border border-outline bg-surface p-5 sm:p-6 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex flex-col gap-1.5 max-w-xl">
          <span className="font-mono text-[12px] leading-[16px] font-medium text-on-primary-tint tabular-nums">
            {pkg.questionCount} Soal · {durationMinutes !== null ? `${durationMinutes} Menit` : 'Tanpa Batas'} · Jalur Umum
          </span>
          <h2 className="text-[20px] leading-[28px] tracking-[-0.2px] font-semibold text-on-surface">
            {pkg.title}
          </h2>
          <p className="text-[14px] leading-[20px] text-on-surface-variant">
            {pkg.description}
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={() => onSelect(pkg)}
          className="w-full sm:w-auto shrink-0"
        >
          <span>Mulai Simulasi</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </Button>
      </div>

      {policy && (
        <div className="pt-4 border-t border-outline grid grid-cols-3 gap-3 sm:gap-4">
          <div className="rounded-lg bg-canvas px-3 py-2.5 flex flex-col gap-0.5">
            <span className="text-[12px] leading-[16px] font-semibold text-on-surface">TWK</span>
            <span className="font-mono text-[13px] sm:text-[14px] leading-[20px] font-medium text-on-surface-variant tabular-nums">
              {policy.simulation.distribution.TWK} soal · PG {policy.simulation.passingGrade.TWK}
            </span>
          </div>

          <div className="rounded-lg bg-canvas px-3 py-2.5 flex flex-col gap-0.5">
            <span className="text-[12px] leading-[16px] font-semibold text-on-surface">TIU</span>
            <span className="font-mono text-[13px] sm:text-[14px] leading-[20px] font-medium text-on-surface-variant tabular-nums">
              {policy.simulation.distribution.TIU} soal · PG {policy.simulation.passingGrade.TIU}
            </span>
          </div>

          <div className="rounded-lg bg-canvas px-3 py-2.5 flex flex-col gap-0.5">
            <span className="text-[12px] leading-[16px] font-semibold text-on-surface">TKP</span>
            <span className="font-mono text-[13px] sm:text-[14px] leading-[20px] font-medium text-on-surface-variant tabular-nums">
              {policy.simulation.distribution.TKP} soal · PG {policy.simulation.passingGrade.TKP}
            </span>
          </div>
        </div>
      )}
    </article>
  );
}
