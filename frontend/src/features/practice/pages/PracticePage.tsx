import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ErrorAlert } from '../../../shared/components/ErrorAlert';
import { PreExamModal, type PreExamTarget } from '../../../shared/components/PreExamModal';
import { CardSkeleton } from '../../../shared/components/Skeleton';
import { subjectFullName } from '../../../shared/constants/subjects';
import { ApiClientError } from '../../../shared/services/httpClient';
import type { SubjectCode } from '../../../shared/types/domain';
import { examApi } from '../../exam';
import { useCatalog, type PackageItem, type TopicSummary } from '../../packages';
import { PracticeSection } from '../components/PracticeSection';

function parseSubjectParam(raw: string | null): 'ALL' | SubjectCode {
  if (raw === 'TWK' || raw === 'TIU' || raw === 'TKP') return raw;
  return 'ALL';
}

export function PracticePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialSubject = parseSubjectParam(searchParams.get('subtest'));

  const { policy, packages, topics, loading, error, reload } = useCatalog();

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
    });
  };

  const openTopicPreExam = (topicItem: TopicSummary) => {
    setStartError(null);
    setPreExamTarget({
      title: `Latihan ${topicItem.subject} — ${topicItem.topic}`,
      description: `Latihan terfokus pada submateri ${topicItem.topic} (${subjectFullName(
        topicItem.subject
      )}) tanpa batas waktu untuk pendalaman konsep dan pembahasan terperinci.`,
      mode: 'PRACTICE',
      questionCount: topicItem.questionCount,
      durationSeconds: null,
      subject: topicItem.subject,
      topic: topicItem.topic,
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
        err instanceof ApiClientError ? err.message : 'Gagal memulai sesi latihan.'
      );
    } finally {
      setStarting(false);
    }
  };

  return (
    <main className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8 space-y-6">
      <section className="max-w-2xl">
        <p className="text-xs sm:text-sm font-medium text-ink-600">
          Mode Latihan Terarah · Tanpa Batas Waktu
        </p>
        <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-ink-900">
          Pilih Latihan
        </h1>
        <p className="mt-2 text-sm sm:text-base text-ink-600 leading-relaxed">
          Fokuskan latihan pada subtes TWK, TIU, atau TKP maupun submateri spesifik untuk
          mempelajari pola soal dan pembahasan secara mendalam.
        </p>
      </section>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <CardSkeleton lines={3} />
          <CardSkeleton lines={3} />
          <CardSkeleton lines={3} />
        </div>
      ) : error ? (
        <ErrorAlert message={error} onRetry={() => void reload()} retryLabel="Muat Ulang" />
      ) : (
        <PracticeSection
          packages={packages}
          topics={topics}
          initialSubject={initialSubject}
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
        onStart={() => void handleStartExam()}
      />
    </main>
  );
}
