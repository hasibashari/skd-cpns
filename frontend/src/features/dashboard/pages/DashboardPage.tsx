import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { ErrorAlert } from '../../../shared/components/ErrorAlert';
import { PreExamModal, type PreExamTarget } from '../../../shared/components/PreExamModal';
import { CardSkeleton, SkeletonBlock } from '../../../shared/components/Skeleton';
import { ApiClientError } from '../../../shared/services/httpClient';
import type { SubjectCode } from '../../../shared/types/domain';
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

  const practicedTopicsBySubject = useMemo(() => {
    const map: Record<SubjectCode, Set<string>> = {
      TWK: new Set<string>(),
      TIU: new Set<string>(),
      TKP: new Set<string>(),
    };

    for (const session of sessions) {
      if (session.status !== 'FINISHED' || session.mode !== 'PRACTICE' || !session.subjectFilter) {
        continue;
      }
      const subject = session.subjectFilter;
      if (session.topicFilter) {
        for (const rawTopic of session.topicFilter.split(',')) {
          const trimmed = rawTopic.trim();
          if (trimmed) map[subject].add(trimmed);
        }
      } else {
        const subjectMax = Math.min(
          policy?.simulation.distribution[subject] ?? DEFAULT_OFFICIAL_MAX[subject],
          stockCountBySubject[subject]
        );
        if (subjectMax > 0 && session.totalQuestions >= subjectMax) {
          for (const t of topics) {
            if (t.subject === subject) {
              map[subject].add(t.topic);
            }
          }
        }
      }
    }

    return map;
  }, [sessions, topics, policy, stockCountBySubject]);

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
            className="inline-flex items-center justify-center rounded-lg bg-primary text-on-primary px-4 py-2 text-[14px] leading-[20px] font-semibold hover:bg-primary-hover transition-colors duration-100 ease-out shrink-0 whitespace-nowrap"
          >
            Lanjutkan
          </Link>
        </section>
      )}

      {/* Single Dominant Hero Card: Simulasi CAT SKD */}
      {catalogLoading ? (
        <CardSkeleton lines={3} />
      ) : (
        <section aria-label="Simulasi CAT utama">
          <article className="rounded-xl border border-primary/30 bg-primary-tint/50 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-5 sm:gap-8">
            <div className="flex flex-col gap-1.5 max-w-xl">
              <span className="text-[12px] leading-[16px] font-semibold text-on-primary-tint">
                Ujian Utama Jalur Umum
              </span>
              <h2 className="text-[20px] sm:text-[24px] leading-[28px] sm:leading-[32px] tracking-[-0.25px] font-bold text-on-surface">
                Simulasi CAT SKD
              </h2>
              <p className="text-[14px] leading-[21px] text-on-surface-variant">
                Format lengkap sesuai standar BKN dengan distribusi TWK, TIU, TKP dan evaluasi ambang batas otomatis.
              </p>
              <dl className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[13px] leading-[18px] font-medium text-on-surface tabular-nums">
                <div>
                  <dt className="sr-only">Jumlah soal</dt>
                  <dd>{simQuestionCount} Soal</dd>
                </div>
                <div>
                  <dt className="sr-only">Durasi</dt>
                  <dd>{simDurationMinutes} Menit</dd>
                </div>
                <div>
                  <dt className="sr-only">Sistem waktu</dt>
                  <dd className="text-on-surface-variant">Timer Server</dd>
                </div>
              </dl>
            </div>

            <div className="shrink-0">
              {primarySimulation ? (
                <button
                  type="button"
                  onClick={() => openSimulationPreExam(primarySimulation)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-on-primary px-5 py-2.5 text-[14px] leading-[20px] font-semibold hover:bg-primary-hover transition-colors duration-100 ease-out cursor-pointer whitespace-nowrap"
                >
                  <span>Mulai Simulasi</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              ) : (
                <Link
                  to="/simulasi"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-primary text-on-primary px-5 py-2.5 text-[14px] leading-[20px] font-semibold hover:bg-primary-hover transition-colors duration-100 ease-out whitespace-nowrap"
                >
                  <span>Mulai Simulasi</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </Link>
              )}
            </div>
          </article>
        </section>
      )}

      {/* Unified Latihan Cepat (TWK / TIU / TKP) */}
      {!catalogLoading && !catalogError && (
        <section aria-label="Latihan Cepat" className="flex flex-col gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-[16px] leading-[24px] font-semibold text-on-surface">
              Latihan Cepat
            </h2>
            <p className="text-[13px] leading-[18px] text-on-surface-variant">
              Pilih subtes untuk memilih satu atau beberapa topik, atur jumlah soal, dan mulai tanpa timer.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 items-stretch">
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
                  className="group h-full text-left rounded-xl border border-outline bg-surface p-4 sm:p-5 flex flex-col justify-between gap-3 transition-colors duration-100 ease-out hover:border-primary hover:bg-primary-tint/40 cursor-pointer"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[18px] leading-[24px] font-bold text-on-surface">
                        {subject}
                      </span>
                      <ArrowRight
                        className="w-4 h-4 text-on-surface-variant group-hover:text-primary transition-colors duration-100 ease-out shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                    <span className="text-[13px] leading-[18px] text-on-surface-variant">
                      {SUBTEST_NAMES[subject]}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 font-mono text-[12px] leading-[16px] font-medium text-on-surface-variant tabular-nums">
                    <span>{topicCount} topik</span>
                    <span aria-hidden="true">·</span>
                    <span>maks {availableMax} soal</span>
                    {practicedCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-success font-sans font-medium">
                          {practicedCount} selesai
                        </span>
                      </>
                    )}
                  </div>
                </button>
              );
            })}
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
            <button
              type="button"
              onClick={() => openQuickPractice('TWK')}
              className="text-left sm:text-right text-[14px] leading-[20px] font-semibold text-primary hover:underline shrink-0 cursor-pointer"
            >
              Mulai Latihan Cepat
            </button>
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
                      className="text-[13px] sm:text-[14px] leading-[18px] sm:leading-[20px] font-semibold text-primary hover:underline whitespace-nowrap"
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
