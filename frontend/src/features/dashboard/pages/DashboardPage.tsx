import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ErrorAlert } from '../../../shared/components/ErrorAlert';
import { PreExamModal, type PreExamTarget } from '../../../shared/components/PreExamModal';
import { CardSkeleton, SkeletonBlock } from '../../../shared/components/Skeleton';
import { ApiClientError } from '../../../shared/services/httpClient';
import type { SubjectCode } from '../../../shared/types/domain';
import { useAuth } from '../../auth';
import { examApi } from '../../exam';
import { useHistory } from '../../history';
import { useCatalog, type PackageItem } from '../../packages';

const SUBTEST_ORDER: SubjectCode[] = ['TWK', 'TIU', 'TKP'];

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
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  const primarySimulation = useMemo(
    () => packages.find((p) => p.mode === 'SIMULATION') ?? null,
    [packages]
  );

  const practiceBySubject = useMemo(() => {
    const map = new Map<SubjectCode, PackageItem>();
    for (const pkg of packages) {
      if (pkg.mode === 'PRACTICE' && pkg.subject) {
        map.set(pkg.subject, pkg);
      }
    }
    return map;
  }, [packages]);

  const questionCountBySubject = useMemo(() => {
    const counts: Record<SubjectCode, number> = { TWK: 0, TIU: 0, TKP: 0 };
    for (const subject of SUBTEST_ORDER) {
      const pkg = practiceBySubject.get(subject);
      if (pkg) {
        counts[subject] = pkg.questionCount;
      } else {
        counts[subject] = topics
          .filter((t) => t.subject === subject)
          .reduce((acc, item) => acc + item.questionCount, 0);
      }
    }
    return counts;
  }, [practiceBySubject, topics]);

  const activeSession = useMemo(
    () => sessions.find((s) => s.status === 'IN_PROGRESS') ?? null,
    [sessions]
  );

  const recentSessions = useMemo(() => sessions.slice(0, 5), [sessions]);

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

  const handleQuickPractice = (subject: SubjectCode) => {
    const pkg = practiceBySubject.get(subject);
    if (pkg) {
      openPackagePreExam(pkg);
      return;
    }
    navigate(`/latihan?subtest=${subject}`);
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

  const simDurationMinutes = primarySimulation?.durationSeconds
    ? Math.round(primarySimulation.durationSeconds / 60)
    : policy
      ? Math.round(policy.simulation.durationSeconds / 60)
      : 100;
  const simQuestionCount =
    primarySimulation?.questionCount ?? policy?.simulation.totalQuestions ?? 110;

  return (
    <main className="mx-auto w-full max-w-[960px] px-4 md:px-8 pt-6 md:py-8 flex flex-col gap-6">
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-[24px] leading-[32px] tracking-[-0.3px] font-bold text-on-canvas">
          Beranda
        </h1>

        {authMode === 'USER' && user ? (
          <Link
            to="/profil"
            className="text-[14px] leading-[20px] font-semibold text-on-surface-variant hover:text-primary transition-colors duration-100 ease-out truncate max-w-[180px]"
          >
            {user.name}
          </Link>
        ) : (
          <Link
            to="/masuk"
            className="text-[14px] leading-[20px] font-semibold text-on-surface-variant hover:text-primary transition-colors duration-100 ease-out"
          >
            Masuk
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
          className="rounded-xl border border-primary bg-primary-tint px-4 sm:px-6 py-4 flex items-center justify-between gap-3 sm:gap-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-0.5 sm:gap-2 min-w-0">
            <span className="text-[13px] sm:text-[15px] leading-[18px] sm:leading-[22px] font-medium sm:font-normal text-on-surface truncate">
              <span className="hidden sm:inline">Sesi belum selesai · </span>
              <span className="sm:hidden block">Sesi belum selesai</span>
              <span className="hidden sm:inline">{activeSession.title}</span>
            </span>
            <span className="font-mono text-[12px] sm:text-[14px] leading-[16px] sm:leading-[20px] font-medium text-on-primary-tint tabular-nums truncate">
              <span className="sm:hidden">{activeSession.title} </span>({activeSession.answeredCount}/
              {activeSession.totalQuestions})
            </span>
          </div>

          <Link
            to={`/ujian/${activeSession.id}`}
            className="inline-flex items-center justify-center rounded-lg bg-primary text-on-primary px-4 py-2 text-[14px] leading-[20px] font-semibold hover:bg-primary-hover transition-colors duration-100 ease-out shrink-0"
          >
            Lanjutkan
          </Link>
        </section>
      )}

      {/* 2-Column Primary Action Grid */}
      {catalogLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <CardSkeleton lines={2} />
          <CardSkeleton lines={2} />
        </div>
      ) : (
        <section aria-label="Menu utama" className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-stretch">
          <article className="h-full rounded-xl border border-outline bg-surface p-4 sm:p-6 flex flex-col justify-between gap-4 sm:gap-6">
            <header className="flex flex-col gap-1">
              <h2 className="text-[18px] sm:text-[20px] leading-[26px] sm:leading-[28px] tracking-[-0.2px] font-semibold text-on-surface">
                Latihan Soal
              </h2>
              <p className="text-[14px] leading-[20px] text-on-surface-variant">
                Per subtes &amp; topik · Tanpa timer
              </p>
            </header>
            <footer>
              <Link
                to="/latihan"
                className="w-full sm:w-auto inline-flex items-center justify-center rounded-lg bg-primary text-on-primary px-4 py-2.5 text-[14px] leading-[20px] font-semibold hover:bg-primary-hover transition-colors duration-100 ease-out"
              >
                Pilih Topik
              </Link>
            </footer>
          </article>

          <article className="h-full rounded-xl border border-outline bg-surface p-4 sm:p-6 flex flex-col justify-between gap-4 sm:gap-6">
            <header className="flex flex-col gap-1">
              <h2 className="text-[18px] sm:text-[20px] leading-[26px] sm:leading-[28px] tracking-[-0.2px] font-semibold text-on-surface">
                Simulasi CAT
              </h2>
              <p className="font-mono text-[12px] sm:text-[14px] leading-[16px] sm:leading-[20px] font-medium text-on-surface-variant tabular-nums">
                {simQuestionCount} Soal · {simDurationMinutes} Menit · Timer Server
              </p>
            </header>
            <footer>
              {primarySimulation ? (
                <button
                  type="button"
                  onClick={() => openPackagePreExam(primarySimulation)}
                  className="w-full sm:w-auto inline-flex items-center justify-center rounded-lg border border-outline bg-surface text-on-surface px-4 py-2.5 text-[14px] leading-[20px] font-semibold hover:bg-canvas transition-colors duration-100 ease-out cursor-pointer"
                >
                  Mulai Simulasi
                </button>
              ) : (
                <Link
                  to="/simulasi"
                  className="w-full sm:w-auto inline-flex items-center justify-center rounded-lg border border-outline bg-surface text-on-surface px-4 py-2.5 text-[14px] leading-[20px] font-semibold hover:bg-canvas transition-colors duration-100 ease-out"
                >
                  Mulai Simulasi
                </Link>
              )}
            </footer>
          </article>
        </section>
      )}

      {/* Latihan Cepat 3-Column Subtest Row */}
      {!catalogLoading && !catalogError && (
        <section aria-label="Latihan Cepat" className="flex flex-col gap-2">
          <h2 className="text-[16px] leading-[24px] font-semibold text-on-surface">
            Latihan Cepat
          </h2>
          <div className="grid grid-cols-3 gap-2 sm:gap-4 items-stretch">
            {SUBTEST_ORDER.map((subject) => (
              <button
                key={subject}
                type="button"
                onClick={() => handleQuickPractice(subject)}
                className="h-full text-left rounded-xl border border-outline bg-surface p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 transition-colors duration-100 ease-out hover:border-primary hover:bg-primary-tint cursor-pointer"
              >
                <span className="text-[16px] leading-[24px] font-semibold text-on-surface">
                  {subject}
                </span>
                <span className="font-mono text-[12px] sm:text-[14px] leading-[16px] sm:leading-[20px] font-medium text-on-surface-variant tabular-nums">
                  {questionCountBySubject[subject]} Soal
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Aktivitas Terakhir */}
      <section aria-label="Aktivitas Terakhir" className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-[16px] leading-[24px] font-semibold text-on-surface">
            Aktivitas Terakhir
          </h2>
          {sessions.length > 0 && (
            <Link
              to="/riwayat"
              className="text-[13px] leading-[18px] font-medium text-on-surface-variant hover:text-primary transition-colors duration-100 ease-out"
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
          <div className="rounded-xl border border-outline bg-surface p-4 space-y-3">
            <SkeletonBlock className="h-5 w-full" />
            <SkeletonBlock className="h-5 w-full" />
          </div>
        ) : recentSessions.length === 0 ? (
          <div className="rounded-xl border border-outline bg-surface px-4 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <p className="text-[14px] leading-[20px] text-on-surface-variant">
              Belum ada sesi latihan atau simulasi.
            </p>
            <Link
              to="/latihan"
              className="text-[14px] leading-[20px] font-semibold text-primary hover:underline shrink-0"
            >
              Mulai Latihan
            </Link>
          </div>
        ) : (
          <div className="rounded-xl border border-outline bg-surface divide-y divide-outline">
            {recentSessions.map((session) => {
              const isFinished = session.status === 'FINISHED';
              return (
                <div
                  key={session.id}
                  className="px-4 py-3 sm:py-4 flex items-center justify-between gap-3 sm:gap-4"
                >
                  <span className="text-[14px] sm:text-[15px] leading-[20px] sm:leading-[22px] text-on-surface truncate">
                    {session.title}
                  </span>

                  <div className="flex items-center gap-4 sm:gap-6 shrink-0">
                    <span className="font-mono text-[14px] leading-[20px] font-medium text-on-surface tabular-nums">
                      {isFinished
                        ? session.totalScore
                        : `${session.answeredCount}/${session.totalQuestions}`}
                    </span>
                    <Link
                      to={isFinished ? `/hasil/${session.id}` : `/ujian/${session.id}`}
                      className="text-[13px] sm:text-[14px] leading-[18px] sm:leading-[20px] font-semibold text-primary hover:underline"
                    >
                      {isFinished ? 'Pembahasan' : 'Lanjutkan'}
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
        onStart={() => void handleStartExam()}
      />
    </main>
  );
}
