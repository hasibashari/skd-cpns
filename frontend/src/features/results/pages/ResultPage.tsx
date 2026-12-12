import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ErrorAlert } from '../../../shared/components/ErrorAlert';
import { PageContainer } from '../../../shared/components/PageContainer';
import { CardSkeleton } from '../../../shared/components/Skeleton';
import { ReviewSection, useReviewSession } from '../../review';
import { ScoreSummaryPanel } from '../components/ScoreSummaryPanel';

export function ResultPage() {
  const { id: sessionId } = useParams<{ id: string }>();
  const { data, loading, error } = useReviewSession(sessionId);

  if (loading) {
    return (
      <PageContainer>
        <CardSkeleton lines={3} />
        <CardSkeleton lines={4} />
      </PageContainer>
    );
  }

  if (error || !data) {
    return (
      <PageContainer className="gap-4">
        <div>
          <Link
            to="/riwayat"
            className="inline-flex items-center gap-1.5 text-[14px] leading-[20px] font-semibold text-on-surface-variant hover:text-primary transition-colors duration-100 ease-out"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Riwayat</span>
          </Link>
        </div>
        <h1 className="text-[20px] leading-[28px] font-semibold text-on-surface">
          Pembahasan Tidak Tersedia
        </h1>
        <ErrorAlert message={error || 'Data sesi tidak ditemukan.'} />
      </PageContainer>
    );
  }

  const activeSubjectCount = (['TWK', 'TIU', 'TKP'] as const).filter(
    (code) => data.session.questionDistribution[code] > 0
  ).length;

  return (
    <PageContainer className="gap-5 sm:gap-6">
      {/* Top Back Link */}
      <div>
        <Link
          to="/riwayat"
          className="inline-flex items-center gap-1.5 text-[14px] leading-[20px] font-semibold text-on-surface-variant hover:text-primary transition-colors duration-100 ease-out"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Riwayat</span>
        </Link>
      </div>

      {/* Compact Score Card */}
      <ScoreSummaryPanel session={data.session} />

      {/* Review List */}
      <ReviewSection items={data.items} showSubjectSelect={activeSubjectCount > 1} />
    </PageContainer>
  );
}
