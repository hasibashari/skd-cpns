import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ClipboardList } from 'lucide-react';
import { EmptyState } from '../../../shared/components/EmptyState';
import { ErrorAlert } from '../../../shared/components/ErrorAlert';
import { PreExamModal, type PreExamTarget } from '../../../shared/components/PreExamModal';
import { CardSkeleton } from '../../../shared/components/Skeleton';
import { ApiClientError } from '../../../shared/services/httpClient';
import { examApi } from '../../exam';
import { SimulationPackageCard } from '../components/SimulationPackageCard';
import { useCatalog } from '../hooks/useCatalog';
import type { PackageItem } from '../types/packages.types';

export function SimulationPage() {
  const navigate = useNavigate();
  const { policy, packages, loading, error, reload } = useCatalog();

  const [preExamTarget, setPreExamTarget] = useState<PreExamTarget | null>(null);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  const simulationPackages = useMemo(
    () => packages.filter((p) => p.mode === 'SIMULATION'),
    [packages]
  );

  const openPackagePreExam = (pkg: PackageItem) => {
    setStartError(null);
    setPreExamTarget({
      title: pkg.title,
      description: pkg.description,
      mode: pkg.mode,
      questionCount: pkg.questionCount,
      durationSeconds: pkg.durationSeconds,
      packageId: pkg.id,
    });
  };

  const handleStartExam = async () => {
    if (!preExamTarget?.packageId) return;
    setStarting(true);
    setStartError(null);
    try {
      const { session } = await examApi.startSession({ packageId: preExamTarget.packageId });
      setPreExamTarget(null);
      navigate(`/ujian/${session.id}`);
    } catch (err) {
      setStartError(
        err instanceof ApiClientError ? err.message : 'Gagal memulai sesi simulasi.'
      );
    } finally {
      setStarting(false);
    }
  };

  return (
    <main className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8 space-y-6">
      <section className="max-w-2xl">
        <p className="text-xs sm:text-sm font-medium text-ink-600">
          Simulasi CAT BKN · Jalur Umum 2026
        </p>
        <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-ink-900">
          Simulasi CAT Penuh
        </h1>
        <p className="mt-2 text-sm sm:text-base text-ink-600 leading-relaxed">
          Uji kesiapan Anda dengan 110 soal dalam 100 menit, timer tervalidasi server, dan
          penilaian otomatis berdasarkan ambang batas per subtes.
        </p>
      </section>

      {loading ? (
        <CardSkeleton lines={5} />
      ) : error ? (
        <ErrorAlert message={error} onRetry={() => void reload()} retryLabel="Muat Ulang" />
      ) : simulationPackages.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="w-6 h-6" />}
          title="Belum ada paket simulasi"
          description="Paket simulasi CAT belum tersedia saat ini."
        />
      ) : (
        <div className="space-y-5">
          {simulationPackages.map((pkg) => (
            <SimulationPackageCard
              key={pkg.id}
              pkg={pkg}
              policy={policy}
              onSelect={openPackagePreExam}
            />
          ))}

          {policy && (
            <p className="text-xs text-ink-600 leading-relaxed">
              Catatan konfigurasi ({policy.version}): {policy.sourceNote}
            </p>
          )}
        </div>
      )}

      <PreExamModal
        target={preExamTarget}
        policy={policy}
        starting={starting}
        error={startError}
        onClose={() => setPreExamTarget(null)}
        onStart={() => void handleStartExam()}
      />
    </main>
  );
}
