import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ErrorAlert } from '../../../shared/components/ErrorAlert';
import { PreExamModal, type PreExamTarget } from '../../../shared/components/PreExamModal';
import { CardSkeleton } from '../../../shared/components/Skeleton';
import { ApiClientError } from '../../../shared/services/httpClient';
import { useAuth } from '../../auth';
import { examApi } from '../../exam';
import { useHistory } from '../../history';
import { useCatalog, type PackageItem } from '../../packages';
import { ContinueLearningCard } from '../components/ContinueLearningCard';
import { ProgressSummary } from '../components/ProgressSummary';
import { RecentActivityList } from '../components/RecentActivityList';
import { SubtestCardsGrid } from '../components/SubtestCardsGrid';
import { WelcomeHeader } from '../components/WelcomeHeader';

export function DashboardPage() {
  const { mode: authMode, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Preserve backward compatibility for legacy /?mode=latihan and /?mode=simulasi bookmarks
  const legacyMode = searchParams.get('mode');
  useEffect(() => {
    if (legacyMode === 'latihan') {
      navigate('/latihan', { replace: true });
    } else if (legacyMode === 'simulasi') {
      navigate('/simulasi', { replace: true });
    }
  }, [legacyMode, navigate]);

  const { policy, packages, topics, loading: catalogLoading, error: catalogError, reload: reloadCatalog } =
    useCatalog();
  const {
    sessions,
    loading: historyLoading,
    error: historyError,
    reload: reloadHistory,
  } = useHistory(`${authMode}:${user?.id ?? 'guest'}`);

  const [preExamTarget, setPreExamTarget] = useState<PreExamTarget | null>(null);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  const primarySimulation = useMemo(
    () => packages.find((p) => p.mode === 'SIMULATION') ?? null,
    [packages]
  );

  const activeSession = useMemo(
    () => sessions.find((s) => s.status === 'IN_PROGRESS') ?? null,
    [sessions]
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
    if (!preExamTarget) return;
    setStarting(true);
    setStartError(null);
    try {
      const payload = preExamTarget.packageId
        ? { packageId: preExamTarget.packageId }
        : { subject: preExamTarget.subject, topic: preExamTarget.topic };
      const { session } = await examApi.startSession(payload);
      setPreExamTarget(null);
      navigate(`/ujian/${session.id}`);
    } catch (err) {
      setStartError(
        err instanceof ApiClientError ? err.message : 'Gagal memulai sesi ujian.'
      );
    } finally {
      setStarting(false);
    }
  };

  return (
    <main className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8 space-y-6 sm:space-y-8">
      <WelcomeHeader authMode={authMode} user={user} />

      {catalogError && (
        <ErrorAlert
          message={catalogError}
          onRetry={() => void reloadCatalog()}
          retryLabel="Muat Ulang Paket"
        />
      )}

      {catalogLoading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2">
            <CardSkeleton lines={4} />
          </div>
          <CardSkeleton lines={4} />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
          <div className="lg:col-span-2 flex flex-col">
            <ContinueLearningCard
              activeSession={activeSession}
              primarySimulation={primarySimulation}
              policy={policy}
              onStartSimulation={openPackagePreExam}
            />
          </div>
          <ProgressSummary sessions={sessions} loading={historyLoading} />
        </div>
      )}

      {!catalogLoading && !catalogError && (
        <SubtestCardsGrid topics={topics} policy={policy} />
      )}

      {historyError ? (
        <ErrorAlert
          message={historyError}
          onRetry={() => void reloadHistory()}
          retryLabel="Muat Ulang Riwayat"
        />
      ) : (
        <RecentActivityList sessions={sessions} loading={historyLoading} />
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
