import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ErrorAlert } from '../../../shared/components/ErrorAlert';
import { PageContainer, PageHeader } from '../../../shared/components/PageContainer';
import {
  PreExamModal,
  type PreExamStartOptions,
  type PreExamTarget,
} from '../../../shared/components/PreExamModal';
import { CardSkeleton } from '../../../shared/components/Skeleton';
import { subjectFullName } from '../../../shared/constants/subjects';
import { ApiClientError } from '../../../shared/services/httpClient';
import type { SubjectCode } from '../../../shared/types/domain';
import { computePracticeProgress } from '../../../shared/utils/practiceProgress';
import { useAuth } from '../../auth';
import { examApi } from '../../exam';
import { useHistory } from '../../history';
import { useCatalog, type PackageItem, type TopicSummary } from '../../packages';
import { PracticeSection } from '../components/PracticeSection';
import {
  usePracticeFilter,
  type TopicCompletionFilter,
} from '../hooks/usePracticeFilter';

function parseSubjectParam(raw: string | null): 'ALL' | SubjectCode {
  if (raw === 'TWK' || raw === 'TIU' || raw === 'TKP') return raw;
  return 'ALL';
}

export function PracticePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialSubject = parseSubjectParam(searchParams.get('subtest'));

  const { mode: authMode, user } = useAuth();
  const { policy, packages, topics, loading, error, reload } = useCatalog();
  const { sessions } = useHistory(`${authMode}:${user?.id ?? 'guest'}`);

  const { completedTopicKeys, completedSubjects } = useMemo(
    () => computePracticeProgress(sessions, topics, policy),
    [sessions, topics, policy]
  );

  const {
    selectedSubject,
    setSelectedSubject,
    completionFilter,
    setCompletionFilter,
    practicePackages,
    filteredTopics,
  } = usePracticeFilter(packages, topics, completedTopicKeys, completedSubjects, initialSubject);

  const [preExamTarget, setPreExamTarget] = useState<PreExamTarget | null>(null);
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  const openPackagePreExam = (pkg: PackageItem) => {
    setStartError(null);
    setPreExamTarget({
      title: pkg.title,
      description: pkg.description,
      mode: pkg.mode,
      questionCount: pkg.questionCount,
      durationSeconds: pkg.durationSeconds,
      packageId: pkg.id,
      subject: pkg.subject ?? undefined,
      topic: pkg.topic ?? null,
    });
  };

  const openTopicPreExam = (topicItem: TopicSummary) => {
    setStartError(null);
    setPreExamTarget({
      title: `Latihan ${topicItem.subject}: ${topicItem.topic}`,
      description: `Latihan terfokus submateri ${topicItem.topic} (${subjectFullName(
        topicItem.subject
      )}) tanpa batas waktu dengan pembahasan lengkap.`,
      mode: 'PRACTICE',
      questionCount: topicItem.questionCount,
      durationSeconds: null,
      subject: topicItem.subject,
      topic: topicItem.topic,
    });
  };

  const handleStartExam = async (options?: PreExamStartOptions) => {
    if (!preExamTarget) return;
    setStarting(true);
    setStartError(null);
    try {
      const payload =
        preExamTarget.mode === 'PRACTICE' && preExamTarget.subject
          ? {
              subject: preExamTarget.subject,
              topic: preExamTarget.topic ?? null,
              limit: options?.limit ?? undefined,
              shuffle: options?.shuffle ?? false,
            }
          : preExamTarget.packageId
            ? { packageId: preExamTarget.packageId }
            : { subject: preExamTarget.subject, topic: preExamTarget.topic };
      const { session } = await examApi.startSession(payload);
      setPreExamTarget(null);
      navigate(`/ujian/${session.id}`);
    } catch (err) {
      setStartError(
        err instanceof ApiClientError ? err.message : 'Gagal memulai sesi latihan.'
      );
    } finally {
      setStarting(false);
    }
  };

  return (
    <PageContainer>
      <PageHeader
        title="Bank Soal & Latihan"
        subtitle="Latihan terfokus per subtes atau topik tanpa batas waktu dengan pembahasan lengkap."
        rightSlot={
          <div>
            <label htmlFor="topic-filter" className="sr-only">
              Filter status topik
            </label>
            <select
              id="topic-filter"
              value={completionFilter}
              onChange={(e) => setCompletionFilter(e.target.value as TopicCompletionFilter)}
              className="min-h-[40px] rounded-lg border border-outline bg-surface text-on-surface text-[13px] leading-[18px] font-medium py-2 pl-3 pr-8 focus:border-practice focus:outline-none cursor-pointer"
            >
              <option value="all">Semua Topik</option>
              <option value="unfinished">Belum Dikerjakan</option>
              <option value="done">Sudah Dikerjakan</option>
            </select>
          </div>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CardSkeleton lines={1} />
          <CardSkeleton lines={1} />
          <CardSkeleton lines={1} />
          <CardSkeleton lines={1} />
        </div>
      ) : error ? (
        <ErrorAlert message={error} onRetry={() => void reload()} retryLabel="Muat Ulang" />
      ) : (
        <PracticeSection
          selectedSubject={selectedSubject}
          onSelectSubject={setSelectedSubject}
          completionFilter={completionFilter}
          onResetFilters={() => {
            setSelectedSubject('ALL');
            setCompletionFilter('all');
          }}
          practicePackages={practicePackages}
          filteredTopics={filteredTopics}
          completedTopics={completedTopicKeys}
          completedSubjects={completedSubjects}
          onSelectPackage={openPackagePreExam}
          onSelectTopic={openTopicPreExam}
        />
      )}

      <PreExamModal
        target={preExamTarget}
        policy={policy}
        starting={starting}
        error={startError}
        onClose={() => setPreExamTarget(null)}
        onStart={(options) => void handleStartExam(options)}
      />
    </PageContainer>
  );
}
