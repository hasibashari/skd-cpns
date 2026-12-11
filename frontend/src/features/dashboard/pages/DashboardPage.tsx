import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock } from 'lucide-react';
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

const SUBTEST_NAMES: Record<SubjectCode, string> = {
  TWK: 'Tes Wawasan Kebangsaan',
  TIU: 'Tes Intelegensi Umum',
  TKP: 'Tes Karakteristik Pribadi',
};

const DEFAULT_OFFICIAL_MAX: Record<SubjectCode, number> = {
  TWK: 30,
  TIU: 35,
  TKP: 45,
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

  const primarySimulation = useMemo(
    () => packages.find((p) => p.mode === 'SIMULATION') ?? null,
    [packages]
  );

  const topicsBySubject = useMemo(() => {
    const grouped: Record<SubjectCode, number> = { TWK: 0, TIU: 0, TKP: 0 };
    for (const item of topics) {
      grouped[item.subject] += 1;
    }
    return grouped;
  }, [topics]);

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

  const recentSessions = useMemo(() => sessions.slice(0, 5), [sessions]);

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

  const simDurationMinutes = primarySimulation?.durationSeconds
    ? Math.round(primarySimulation.durationSeconds / 60)
    : policy
      ? Math.round(policy.simulation.durationSeconds / 60)
      : 100;
  const simQuestionCount =
    primarySimulation?.questionCount ?? policy?.simulation.totalQuestions ?? 110;

  return (
    <main className="mx-auto w-full max-w-[960px] px-4 md:px-8 py-6 md:py-8 flex flex-col gap-7">
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-4 pb-4 border-b border-outline">
        <h1 className="text-[24px] leading-[32px] tracking-[-0.3px] font-bold text-on-canvas">
          Beranda
        </h1>

        {authMode === 'USER' && user ? (
          <Link
            to="/profil"
            aria-label={`Buka profil ${user.name}`}
            title={user.name}
            className="md:hidden inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-3 border border-outline bg-surface hover:border-primary/60 hover:bg-canvas transition-colors duration-100 ease-out"
          >
            <UserAvatar name={user.name} size="sm" />
            <span className="text-[14px] leading-[20px] font-semibold text-on-surface truncate max-w-[120px]">
              {user.name}
            </span>
          </Link>
        ) : (
          <Link
            to="/masuk"
            aria-label="Masuk ke akun"
            title="Masuk"
            className="md:hidden inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-3 border border-outline bg-surface hover:border-primary/60 hover:bg-canvas transition-colors duration-100 ease-out"
          >
            <UserAvatar size="sm" />
            <span className="text-[14px] leading-[20px] font-semibold text-on-surface">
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

      {/* Conditional Resume Strip (subtle left-accent bar so Simulation Desk remains dominant) */}
      {activeSession && (
        <section
          aria-label="Lanjutkan sesi"
          className="rounded-lg border border-outline border-l-4 border-l-warning bg-surface px-4 sm:px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4"
        >
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
              <span className="inline-flex items-center gap-1.5 text-[12px] leading-[16px] font-semibold text-warning shrink-0">
                <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                Sesi berlangsung
              </span>
              <span className="font-mono text-[12px] leading-[16px] font-semibold text-on-surface-variant tabular-nums shrink-0">
                {activeSession.answeredCount}/{activeSession.totalQuestions} dijawab
              </span>
            </div>
            <span className="text-[14px] sm:text-[15px] leading-[20px] sm:leading-[22px] font-semibold text-on-surface line-clamp-2 sm:truncate">
              {activeSession.title}
            </span>
          </div>

          <Link
            to={`/ujian/${activeSession.id}`}
            className={buttonClasses({
              variant: 'secondary',
              size: 'md',
              className: 'w-full sm:w-auto border-primary/40 text-primary hover:bg-primary-tint shrink-0',
            })}
          >
            Lanjutkan
          </Link>
        </section>
      )}

      {/* Official Timed Simulation Desk (Single Dominant Visual Anchor) */}
      {catalogLoading ? (
        <CardSkeleton lines={3} />
      ) : (
        <section aria-label="Simulasi CAT utama">
          <article className="rounded-lg border border-exam-navy-border bg-exam-navy text-on-exam-navy p-5 sm:p-7 flex flex-col gap-6">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-5 sm:gap-8">
              <div className="flex flex-col gap-2 max-w-xl">
                <h2 className="text-[22px] sm:text-[26px] leading-[30px] sm:leading-[34px] tracking-[-0.3px] font-bold text-white">
                  Simulasi CAT SKD
                </h2>
                <p className="text-[14px] leading-[22px] text-on-exam-navy-muted">
                  Ujian resmi Jalur Umum sesuai standar BKN dengan distribusi TWK, TIU, TKP dan
                  evaluasi ambang batas otomatis.
                </p>
              </div>

              <div className="shrink-0">
                {primarySimulation ? (
                  <button
                    type="button"
                    onClick={() => openSimulationPreExam(primarySimulation)}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-white text-exam-navy px-5 py-2.5 min-h-[44px] text-[14px] leading-[20px] font-semibold hover:bg-white/90 transition-colors duration-100 ease-out cursor-pointer whitespace-nowrap"
                  >
                    <span>Mulai Simulasi</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                ) : (
                  <Link
                    to="/simulasi"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-white text-exam-navy px-5 py-2.5 min-h-[44px] text-[14px] leading-[20px] font-semibold hover:bg-white/90 transition-colors duration-100 ease-out whitespace-nowrap"
                  >
                    <span>Mulai Simulasi</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>

            <dl className="pt-4 border-t border-exam-navy-border grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3">
              <div>
                <dt className="text-[12px] leading-[16px] text-on-exam-navy-muted">Jumlah Soal</dt>
                <dd className="mt-0.5 font-mono text-[15px] sm:text-[16px] leading-[22px] font-semibold text-white tabular-nums">
                  {simQuestionCount} Soal
                </dd>
              </div>
              <div>
                <dt className="text-[12px] leading-[16px] text-on-exam-navy-muted">Durasi Ujian</dt>
                <dd className="mt-0.5 font-mono text-[15px] sm:text-[16px] leading-[22px] font-semibold text-white tabular-nums">
                  {simDurationMinutes} Menit
                </dd>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <dt className="text-[12px] leading-[16px] text-on-exam-navy-muted">Sistem Waktu</dt>
                <dd className="mt-0.5 font-mono text-[15px] sm:text-[16px] leading-[22px] font-semibold text-white">
                  Timer Server
                </dd>
              </div>
            </dl>
          </article>
        </section>
      )}

      {/* Relaxed Untimed Practice: Latihan Cepat (Visually Distinct from Official Simulation) */}
      {!catalogLoading && !catalogError && (
        <section aria-label="Latihan Cepat" className="flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
            <div>
              <h2 className="text-[17px] leading-[24px] font-semibold text-on-surface">
                Latihan Cepat
              </h2>
              <p className="text-[13px] leading-[19px] text-on-surface-variant">
                Pilih subtes untuk latihan per topik tanpa timer dengan jumlah soal fleksibel.
              </p>
            </div>
          </div>

          <div className="rounded-lg border border-outline bg-surface divide-y divide-outline sm:divide-y-0 sm:divide-x sm:grid sm:grid-cols-3">
            {SUBTEST_ORDER.map((subject) => {
              const officialMax =
                policy?.simulation.distribution[subject] ?? DEFAULT_OFFICIAL_MAX[subject];
              const availableMax = Math.min(officialMax, stockCountBySubject[subject]);
              const topicCount = topicsBySubject[subject];
              const practicedCount = practicedTopicsBySubject[subject].size;

              return (
                <button
                  key={subject}
                  type="button"
                  onClick={() => openQuickPractice(subject)}
                  className="group w-full h-full text-left p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors duration-100 ease-out hover:bg-practice-tint/45 cursor-pointer"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[18px] leading-[24px] font-bold text-on-surface group-hover:text-practice transition-colors duration-100 ease-out">
                        {subject}
                      </span>
                      <ArrowRight
                        className="w-4 h-4 text-on-surface-variant group-hover:text-practice transition-colors duration-100 ease-out shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                    <span className="text-[13px] leading-[18px] text-on-surface-variant">
                      {SUBTEST_NAMES[subject]}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-outline/70 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[12px] leading-[16px]">
                    <span className="font-mono font-medium text-on-surface-variant tabular-nums">
                      {topicCount} topik (maks {availableMax})
                    </span>
                    {practicedCount > 0 ? (
                      <span className="inline-flex items-center gap-1 font-medium text-success whitespace-nowrap">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{practicedCount} selesai</span>
                      </span>
                    ) : (
                      <span className="text-on-surface-variant whitespace-nowrap">Tanpa timer</span>
                    )}
                  </div>
                </button>
              );
            })}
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
