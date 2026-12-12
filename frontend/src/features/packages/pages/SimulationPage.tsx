import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Timer } from 'lucide-react';
import { EmptyState } from '../../../shared/components/EmptyState';
import { ErrorAlert } from '../../../shared/components/ErrorAlert';
import { PageContainer, PageHeader } from '../../../shared/components/PageContainer';
import { PreExamModal, type PreExamTarget } from '../../../shared/components/PreExamModal';
import { CardSkeleton } from '../../../shared/components/Skeleton';
import { ApiClientError } from '../../../shared/services/httpClient';
import { useAuth } from '../../auth';
import { examApi } from '../../exam';
import { useHistory } from '../../history';
import {
  SimulationPackageCard,
  type PackageAttemptStats,
} from '../components/SimulationPackageCard';
import { useCatalog } from '../hooks/useCatalog';
import type { PackageItem } from '../types/packages.types';

export function SimulationPage() {
  const navigate = useNavigate();
  const { mode: authMode, user } = useAuth();
  const { policy, packages, loading, error, reload } = useCatalog();
  const { sessions } = useHistory(`${authMode}:${user?.id ?? 'guest'}`);

  const [preExamTarget, setPreExamTarget] = useState<PreExamTarget | null>(null);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  const simulationPackages = useMemo(
    () => packages.filter(p => p.mode === 'SIMULATION'),
    [packages],
  );

  const statsByTitle = useMemo(() => {
    const map = new Map<string, PackageAttemptStats>();
    for (const s of sessions) {
      if (s.mode !== 'SIMULATION') continue;
      const current = map.get(s.title) ?? {
        attemptCount: 0,
        bestScore: null,
        hasPassed: false,
        inProgressSessionId: null,
      };
      if (s.status === 'IN_PROGRESS') {
        current.inProgressSessionId = current.inProgressSessionId ?? s.id;
      } else {
        current.attemptCount += 1;
        current.bestScore =
          current.bestScore === null ? s.totalScore : Math.max(current.bestScore, s.totalScore);
        if (s.isPassed) current.hasPassed = true;
      }
      map.set(s.title, current);
    }
    return map;
  }, [sessions]);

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
      setStartError(err instanceof ApiClientError ? err.message : 'Gagal memulai sesi simulasi.');
    } finally {
      setStarting(false);
    }
  };

  return (
    <PageContainer>
      <PageHeader
        title='Simulasi CAT'
        subtitle='Ujian berbatas waktu sesuai format SKD CPNS Jalur Umum.'
        rightSlot={
          policy ? (
            <div className='flex items-center gap-4 font-mono text-[13px] leading-[18px] font-medium text-on-surface-variant tabular-nums'>
              <span>{simulationPackages.length} Paket</span>
              <span className='h-3.5 w-px bg-outline' aria-hidden='true' />
              <span>{policy.simulation.totalQuestions} Soal</span>
              <span className='h-3.5 w-px bg-outline' aria-hidden='true' />
              <span>{Math.round(policy.simulation.durationSeconds / 60)} Menit</span>
            </div>
          ) : undefined
        }
      />

      {loading ? (
        <CardSkeleton lines={4} />
      ) : error ? (
        <ErrorAlert message={error} onRetry={() => void reload()} retryLabel='Muat Ulang' />
      ) : simulationPackages.length === 0 ? (
        <EmptyState
          icon={<Timer className='w-5 h-5' />}
          title='Belum ada paket simulasi'
          description='Paket simulasi CAT belum tersedia saat ini.'
        />
      ) : (
        <div className='flex flex-col gap-4'>
          {simulationPackages.map(pkg => (
            <SimulationPackageCard
              key={pkg.id}
              pkg={pkg}
              stats={statsByTitle.get(pkg.title)}
              onSelect={openPackagePreExam}
              onResume={sessionId => navigate(`/ujian/${sessionId}`)}
            />
          ))}

          {policy && (
            <p className='text-[12px] leading-[18px] text-on-surface-variant'>
              {policy.sourceNote}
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
    </PageContainer>
  );
}
