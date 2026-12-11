import { ArrowRight } from 'lucide-react';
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
    <article className="rounded-lg border border-outline bg-surface overflow-hidden">
      {/* Formal Official Exam Band */}
      <div className="bg-exam-navy text-on-exam-navy px-4 sm:px-6 py-5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex flex-col gap-1.5 max-w-xl">
          <h2 className="text-[19px] sm:text-[20px] leading-[26px] sm:leading-[28px] tracking-[-0.2px] font-bold text-white">
            {pkg.title}
          </h2>
          <p className="text-[14px] leading-[21px] text-on-exam-navy-muted">
            {pkg.description}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onSelect(pkg)}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-white text-exam-navy px-5 py-2.5 min-h-[44px] text-[14px] leading-[20px] font-semibold hover:bg-white/90 transition-colors duration-100 ease-out cursor-pointer shrink-0 whitespace-nowrap"
        >
          <span>Mulai Simulasi</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>

      {/* Structured Exam Specification & Passing Grade Table */}
      <div className="px-4 sm:px-6 py-4 flex flex-col gap-4">
        <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 pb-4 border-b border-outline">
          <div>
            <dt className="text-[12px] leading-[16px] text-on-surface-variant">Total Soal</dt>
            <dd className="mt-0.5 font-mono text-[14px] sm:text-[15px] font-semibold text-on-surface tabular-nums">
              {pkg.questionCount} soal
            </dd>
          </div>
          <div>
            <dt className="text-[12px] leading-[16px] text-on-surface-variant">Durasi</dt>
            <dd className="mt-0.5 font-mono text-[14px] sm:text-[15px] font-semibold text-on-surface tabular-nums">
              {durationMinutes !== null ? `${durationMinutes} menit` : 'Tanpa batas'}
            </dd>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <dt className="text-[12px] leading-[16px] text-on-surface-variant">Jalur &amp; Waktu</dt>
            <dd className="mt-0.5 text-[14px] sm:text-[15px] font-semibold text-on-surface">
              Umum (Timer Server)
            </dd>
          </div>
        </dl>

        {policy && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4">
            {(
              [
                {
                  code: 'TWK',
                  count: policy.simulation.distribution.TWK,
                  pg: policy.simulation.passingGrade.TWK,
                },
                {
                  code: 'TIU',
                  count: policy.simulation.distribution.TIU,
                  pg: policy.simulation.passingGrade.TIU,
                },
                {
                  code: 'TKP',
                  count: policy.simulation.distribution.TKP,
                  pg: policy.simulation.passingGrade.TKP,
                },
              ] as const
            ).map((sub) => (
              <div
                key={sub.code}
                className="rounded-lg bg-canvas px-3.5 py-2.5 flex sm:flex-col items-center sm:items-stretch justify-between gap-2 sm:gap-1"
              >
                <div className="flex items-baseline gap-2 sm:justify-between">
                  <span className="font-mono text-[13px] leading-[18px] font-semibold text-on-surface">
                    {sub.code}
                  </span>
                  <span className="font-mono text-[12px] leading-[16px] text-on-surface-variant tabular-nums">
                    {sub.count} soal
                  </span>
                </div>
                <span className="font-mono text-[12px] leading-[16px] font-medium text-primary tabular-nums whitespace-nowrap">
                  Ambang batas ≥ {sub.pg}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
