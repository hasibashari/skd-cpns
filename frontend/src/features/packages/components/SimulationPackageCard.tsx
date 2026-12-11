import { ArrowRight, Clock, FileText, ShieldCheck } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { Card } from '../../../shared/components/Card';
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
    <Card padded={false} className="overflow-hidden">
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Main package description & subtest breakdown */}
        <div className="lg:col-span-8 p-5 sm:p-7 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-600 font-mono tabular-nums">
              <span className="font-semibold text-brand-700">Simulasi CAT Penuh</span>
              <span aria-hidden="true">·</span>
              <span>Jalur Umum</span>
            </div>
            <h2 className="mt-2 text-xl sm:text-2xl font-bold text-ink-900">{pkg.title}</h2>
            <p className="mt-2 text-sm sm:text-base text-ink-600 leading-relaxed">
              {pkg.description}
            </p>
          </div>

          {policy && (
            <div className="pt-5 border-t border-border grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <p className="text-xs font-semibold text-ink-600">TWK</p>
                <p className="mt-1 text-base font-bold text-ink-900 font-mono tabular-nums">
                  {policy.simulation.distribution.TWK} soal · PG ≥{' '}
                  {policy.simulation.passingGrade.TWK}
                </p>
                <p className="mt-1 text-xs text-ink-600 leading-relaxed">
                  Nasionalisme, Integritas, Bela Negara, Empat Konsensus, Bahasa Negara
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-ink-600">TIU</p>
                <p className="mt-1 text-base font-bold text-ink-900 font-mono tabular-nums">
                  {policy.simulation.distribution.TIU} soal · PG ≥{' '}
                  {policy.simulation.passingGrade.TIU}
                </p>
                <p className="mt-1 text-xs text-ink-600 leading-relaxed">
                  Verbal, Numerik, Penalaran Induktif, Matriks, Serial & Analogi Figural
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold text-ink-600">TKP</p>
                <p className="mt-1 text-base font-bold text-ink-900 font-mono tabular-nums">
                  {policy.simulation.distribution.TKP} soal · PG ≥{' '}
                  {policy.simulation.passingGrade.TKP}
                </p>
                <p className="mt-1 text-xs text-ink-600 leading-relaxed">
                  Pelayanan Publik, Jejaring Kerja, Sosial Budaya, TIK, Profesionalisme, Anti
                  Radikalisme
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right instruction & CTA panel (stacks cleanly on mobile) */}
        <div className="lg:col-span-4 bg-canvas border-t lg:border-t-0 lg:border-l border-border p-5 sm:p-7 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-ink-900">Ringkasan Pelaksanaan</h3>

            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="inline-flex items-center gap-2 text-ink-600">
                  <FileText className="w-4 h-4 text-brand-600 shrink-0" aria-hidden="true" />
                  <span>Jumlah Soal</span>
                </dt>
                <dd className="font-mono tabular-nums font-bold text-ink-900">
                  {pkg.questionCount} soal
                </dd>
              </div>

              <div className="flex items-center justify-between gap-3">
                <dt className="inline-flex items-center gap-2 text-ink-600">
                  <Clock className="w-4 h-4 text-brand-600 shrink-0" aria-hidden="true" />
                  <span>Durasi</span>
                </dt>
                <dd className="font-mono tabular-nums font-bold text-ink-900">
                  {durationMinutes !== null ? `${durationMinutes} menit` : 'Tanpa batas'}
                </dd>
              </div>

              <div className="flex items-start gap-2 pt-2 border-t border-border text-xs text-ink-600 leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Kelulusan membutuhkan setiap subtes memenuhi ambang batas masing-masing, bukan
                  hanya skor total.
                </span>
              </div>
            </dl>
          </div>

          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={() => onSelect(pkg)}
          >
            <span>Mulai Simulasi</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
