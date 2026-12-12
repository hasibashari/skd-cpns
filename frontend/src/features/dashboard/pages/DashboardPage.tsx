import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Brain,
  Clock,
  Landmark,
  Timer,
  Users,
} from 'lucide-react';
import { buttonClasses } from '../../../shared/components/Button';
import { ErrorAlert } from '../../../shared/components/ErrorAlert';
import { PreExamModal, type PreExamTarget } from '../../../shared/components/PreExamModal';
import { CardSkeleton, SkeletonBlock } from '../../../shared/components/Skeleton';
import { UserAvatar } from '../../../shared/components/UserAvatar';
import { ApiClientError } from '../../../shared/services/httpClient';
import type { SubjectCode } from '../../../shared/types/domain';
import { computePracticeProgress } from '../../../shared/utils/practiceProgress';
import { useAuth } from '../../auth';
import { examApi } from '../../exam';
import { useHistory } from '../../history';
import { useCatalog, type PackageItem } from '../../packages';
import {
  QuickPracticeModal,
  type QuickPracticeStartPayload,
} from '../components/QuickPracticeModal';

const SUBTEST_ORDER: SubjectCode[] = ['TWK', 'TIU', 'TKP'];

const SUBTEST_ICON: Record<SubjectCode, typeof Landmark> = {
  TWK: Landmark,
  TIU: Brain,
  TKP: Users,
};

export function DashboardPage() {
  const { mode: authMode, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    policy,
    packages,
    topics,
    loading: catalogLoading,
    error: catalogError,
    reload: reloadCatalog,
  } = useCatalog();

  const {
    sessions,
    loading: historyLoading,
    error: historyError,
    reload: reloadHistory,
  } = useHistory(`${authMode}:${user?.id ?? 'guest'}`);

  const [preExamTarget, setPreExamTarget] = useState<PreExamTarget | null>(null);
  const [quickPracticeSubject, setQuickPracticeSubject] = useState<SubjectCode | null>(null);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  // Preserve backward compatibility for legacy /?mode=simulasi and /?mode=latihan bookmarks
  const legacyMode = searchParams.get('mode');
  const legacySubtest = searchParams.get('subtest');
  useEffect(() => {
    if (legacyMode === 'simulasi') {
      navigate('/simulasi', { replace: true });
      return;
    }
    if (legacyMode === 'latihan') {
      const matched = SUBTEST_ORDER.includes(legacySubtest as SubjectCode)
        ? (legacySubtest as SubjectCode)
        : 'TWK';
      setQuickPracticeSubject(matched);
      setSearchParams({}, { replace: true });
    }
  }, [legacyMode, legacySubtest, navigate, setSearchParams]);

  const simulationPackages = useMemo(
    () => packages.filter((p) => p.mode === 'SIMULATION'),
    [packages]
  );

  const nextSimulation = useMemo(() => {
    if (simulationPackages.length === 0) return null;
    const finishedTitles = new Set(
      sessions
        .filter((s) => s.mode === 'SIMULATION' && s.status === 'FINISHED')
        .map((s) => s.title)
    );
    return (
      simulationPackages.find((pkg) => !finishedTitles.has(pkg.title)) ??
      simulationPackages[0]
    );
  }, [simulationPackages, sessions]);

  const stockCountBySubject = useMemo(() => {
    const counts: Record<SubjectCode, number> = { TWK: 0, TIU: 0, TKP: 0 };
    for (const item of topics) {
      counts[item.subject] += item.questionCount;
    }
    return counts;
  }, [topics]);

  const { bySubject: practicedTopicsBySubject } = useMemo(
    () => computePracticeProgress(sessions, topics, policy),
    [sessions, topics, policy]
  );

  const activeSession = useMemo(
    () => sessions.find((s) => s.status === 'IN_PROGRESS') ?? null,
    [sessions]
  );

  const recentSessions = useMemo(() => sessions.slice(0, 4), [sessions]);

  const openSimulationPreExam = (pkg: PackageItem) => {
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

  const openQuickPractice = (subject: SubjectCode) => {
    setStartError(null);
    setQuickPracticeSubject(subject);
  };

  const handleStartSimulation = async () => {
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

  const handleStartQuickPractice = async (payload: QuickPracticeStartPayload) => {
    setStarting(true);
    setStartError(null);
    try {
      const { session } = await examApi.startSession({
        subject: payload.subject,
        topics: payload.topics,
        limit: payload.limit,
        shuffle: payload.shuffle,
      });
      setQuickPracticeSubject(null);
      navigate(`/ujian/${session.id}`);
    } catch (err) {
      setStartError(
        err instanceof ApiClientError ? err.message : 'Gagal memulai sesi latihan.'
      );
    } finally {
      setStarting(false);
    }
  };

  const simDurationMinutes = nextSimulation?.durationSeconds
    ? Math.round(nextSimulation.durationSeconds / 60)
    : policy
      ? Math.round(policy.simulation.durationSeconds / 60)
      : 100;
  const simQuestionCount =
    nextSimulation?.questionCount ?? policy?.simulation.totalQuestions ?? 110;
  const firstName =
    authMode === 'USER' && user ? user.name.trim().split(/\s+/)[0] : null;

  return (
    <main className="mx-auto w-full max-w-[960px] px-4 md:px-8 py-5 md:py-7 flex flex-col gap-5 sm:gap-6">
      {/* Compact Personal Header */}
      <header className="flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[22px] sm:text-[24px] leading-[28px] sm:leading-[32px] tracking-[-0.3px] font-bold text-on-canvas truncate">
            {firstName ? `Halo, ${firstName}` : 'Persiapan SKD CPNS'}
          </h1>
          <p className="mt-0.5 text-[13px] leading-[18px] text-on-surface-variant">
            Pilih menu latihan atau mulai simulasi CAT.
          </p>
        </div>

        {authMode === 'USER' && user ? (
          <Link
            to="/profil"
            aria-label={`Buka profil ${user.name}`}
            title={user.name}
            className="md:hidden inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-3 border border-outline bg-surface hover:border-primary/60 hover:bg-canvas transition-colors duration-100 ease-out shrink-0"
          >
            <UserAvatar name={user.name} size="sm" />
            <span className="text-[13px] leading-[18px] font-semibold text-on-surface truncate max-w-[100px]">
              {firstName}
            </span>
          </Link>
        ) : (
          <Link
            to="/masuk"
            aria-label="Masuk ke akun"
            title="Masuk"
            className="md:hidden inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-3 border border-outline bg-surface hover:border-primary/60 hover:bg-canvas transition-colors duration-100 ease-out shrink-0"
          >
            <UserAvatar size="sm" />
            <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
              Masuk
            </span>
          </Link>
        )}
      </header>

      {catalogError && (
        <ErrorAlert
          message={catalogError}
          onRetry={() => void reloadCatalog()}
          retryLabel="Muat Ulang Paket"
        />
      )}

      {/* Conditional Resume Strip */}
      {activeSession && (
        <section
          aria-label="Lanjutkan sesi"
          className="rounded-xl border border-outline border-l-4 border-l-warning bg-surface px-4 py-3 flex items-center justify-between gap-3"
        >
          <div className="min-w-0 flex flex-col gap-0.5">
            <div className="flex items-center gap-2 text-[12px] leading-[16px]">
              <span className="inline-flex items-center gap-1 font-semibold text-warning shrink-0">
                <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Berlangsung
              </span>
              <span className="font-mono font-semibold text-on-surface-variant tabular-nums">
                {activeSession.answeredCount}/{activeSession.totalQuestions}
              </span>
            </div>
            <span className="text-[14px] leading-[20px] font-semibold text-on-surface truncate">
              {activeSession.title}
            </span>
          </div>

          <Link
            to={`/ujian/${activeSession.id}`}
            className={buttonClasses({
              variant: 'secondary',
              size: 'sm',
              className: 'border-primary/40 text-primary hover:bg-primary-tint shrink-0',
            })}
          >
            Lanjutkan
          </Link>
        </section>
      )}

      {/* Quick-Access Menu Grid (Mobile-App Launcher Style) */}
      {catalogLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
          <SkeletonBlock className="h-[104px] rounded-xl" />
          <SkeletonBlock className="h-[104px] rounded-xl" />
          <SkeletonBlock className="h-[104px] rounded-xl" />
          <SkeletonBlock className="h-[104px] rounded-xl" />
        </div>
      ) : (
        <section aria-label="Menu utama">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
            <Link
              to="/simulasi"
              className="group rounded-xl border border-outline bg-surface p-3 sm:p-4 flex flex-col items-center text-center gap-2 hover:border-practice/50 hover:bg-practice-tint/35 transition-colors duration-100 ease-out"
            >
              <span className="w-10 h-10 rounded-xl bg-practice-tint text-practice inline-flex items-center justify-center shrink-0">
                <Timer className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <div className="text-[13px] sm:text-[14px] leading-[18px] font-semibold text-on-surface">
                  Simulasi CAT
                </div>
                <div className="mt-0.5 font-mono text-[11px] leading-[15px] text-on-surface-variant tabular-nums">
                  {simulationPackages.length} Paket
                </div>
              </div>
            </Link>

            {SUBTEST_ORDER.map((subject) => {
              const Icon = SUBTEST_ICON[subject];
              return (
                <button
                  key={subject}
                  type="button"
                  onClick={() => openQuickPractice(subject)}
                  className="group rounded-xl border border-outline bg-surface p-3 sm:p-4 flex flex-col items-center text-center gap-2 hover:border-practice/50 hover:bg-practice-tint/35 transition-colors duration-100 ease-out cursor-pointer"
                >
                  <span className="w-10 h-10 rounded-xl bg-practice-tint text-practice inline-flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13px] sm:text-[14px] leading-[18px] font-semibold text-on-surface">
                      {subject}
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] leading-[15px] text-on-surface-variant tabular-nums">
                      {stockCountBySubject[subject]} Soal
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Simulasi CAT Primary CTA Banner */}
      {catalogLoading ? (
        <CardSkeleton lines={2} />
      ) : (
        <section aria-label="Simulasi CAT utama">
          <div className="rounded-xl border border-exam-navy-border bg-exam-navy text-on-exam-navy px-5 py-5 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="text-[17px] sm:text-[18px] leading-[24px] font-bold text-white">
                {nextSimulation ? nextSimulation.title : 'Simulasi CAT SKD'}
              </h2>
              <p className="mt-1 text-[13px] leading-[19px] text-on-exam-navy-muted">
                Uji kesiapan SKD dengan {simQuestionCount} soal dalam {simDurationMinutes} menit.
              </p>
            </div>

            {nextSimulation ? (
              <button
                type="button"
                onClick={() => openSimulationPreExam(nextSimulation)}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-white text-exam-navy px-5 py-2.5 min-h-[44px] text-[14px] leading-[20px] font-semibold hover:bg-white/90 transition-colors duration-100 ease-out cursor-pointer shrink-0 whitespace-nowrap"
              >
                <span>Mulai Simulasi</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            ) : (
              <Link
                to="/simulasi"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-white text-exam-navy px-5 py-2.5 min-h-[44px] text-[14px] leading-[20px] font-semibold hover:bg-white/90 transition-colors duration-100 ease-out shrink-0 whitespace-nowrap"
              >
                <span>Pilih Paket Simulasi</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </Link>
            )}
          </div>
        </section>
      )}

      {/* Aktivitas Terakhir */}
      <section aria-label="Aktivitas Terakhir" className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-[17px] leading-[24px] font-semibold text-on-surface">
            Aktivitas Terakhir
          </h2>
          {sessions.length > 0 && (
            <Link
              to="/riwayat"
              className="text-[13px] leading-[18px] font-semibold text-on-surface-variant hover:text-primary transition-colors duration-100 ease-out"
            >
              Lihat semua
            </Link>
          )}
        </div>

        {historyError ? (
          <ErrorAlert
            message={historyError}
            onRetry={() => void reloadHistory()}
            retryLabel="Muat Ulang Riwayat"
          />
        ) : historyLoading ? (
          <div className="rounded-lg border border-outline bg-surface p-4 space-y-3">
            <SkeletonBlock className="h-5 w-full" />
            <SkeletonBlock className="h-5 w-full" />
          </div>
        ) : recentSessions.length === 0 ? (
          <div className="rounded-lg border border-outline bg-surface px-4 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <p className="text-[14px] leading-[20px] text-on-surface-variant">
              Belum ada sesi latihan atau simulasi.
            </p>
            <button
              type="button"
              onClick={() => openQuickPractice('TWK')}
              className="text-left sm:text-right text-[14px] leading-[20px] font-semibold text-practice hover:underline shrink-0 cursor-pointer"
            >
              Mulai Latihan Cepat
            </button>
          </div>
        ) : (
          <div className="rounded-lg border border-outline bg-surface divide-y divide-outline">
            {recentSessions.map((session) => {
              const isFinished = session.status === 'FINISHED';
              return (
                <div
                  key={session.id}
                  className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4"
                >
                  <span className="text-[14px] sm:text-[15px] leading-[20px] sm:leading-[22px] font-medium text-on-surface line-clamp-2 sm:truncate">
                    {session.title}
                  </span>

                  <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 shrink-0">
                    <span className="font-mono text-[13px] sm:text-[14px] leading-[20px] font-semibold text-on-surface tabular-nums">
                      {isFinished
                        ? `Skor ${session.totalScore}`
                        : `${session.answeredCount}/${session.totalQuestions} dijawab`}
                    </span>
                    <Link
                      to={isFinished ? `/hasil/${session.id}` : `/ujian/${session.id}`}
                      className="text-[13px] sm:text-[14px] leading-[18px] sm:leading-[20px] font-semibold text-primary hover:underline whitespace-nowrap"
                    >
                      {isFinished ? 'Hasil & Pembahasan' : 'Lanjutkan'}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <PreExamModal
        target={preExamTarget}
        policy={policy}
        starting={starting}
        error={startError}
        onClose={() => setPreExamTarget(null)}
        onStart={() => void handleStartSimulation()}
      />

      <QuickPracticeModal
        subject={quickPracticeSubject}
        topics={topics}
        practicedTopics={
          quickPracticeSubject ? practicedTopicsBySubject[quickPracticeSubject] : new Set<string>()
        }
        policy={policy}
        starting={starting}
        error={startError}
        onClose={() => setQuickPracticeSubject(null)}
        onStart={(payload) => void handleStartQuickPractice(payload)}
      />
    </main>
  );
}
