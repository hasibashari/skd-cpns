import { useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ErrorAlert } from '../../../shared/components/ErrorAlert';
import { CardSkeleton } from '../../../shared/components/Skeleton';
import { ReviewSection, useReviewSession } from '../../review';
import { ScoreSummaryPanel } from '../components/ScoreSummaryPanel';

export function ResultPage() {
  const { id: sessionId } = useParams<{ id: string }>();
  const { data, loading, error } = useReviewSession(sessionId);
  const reviewAnchorRef = useRef<HTMLDivElement | null>(null);

  const scrollToReview = () => {
    reviewAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (loading) {
    return (
      <main className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8 space-y-6">
        <CardSkeleton lines={4} />
        <CardSkeleton lines={5} />
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-10 space-y-4">
        <h1 className="text-xl font-bold text-ink-900">Pembahasan Tidak Tersedia</h1>
        <ErrorAlert message={error || 'Data sesi tidak ditemukan.'} />
        <div>
          <Link
            to="/riwayat"
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-brand-600 rounded-xl hover:bg-brand-700"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Riwayat</span>
          </Link>
        </div>
      </main>
    );
  }

  const activeSubjectCount = (['TWK', 'TIU', 'TKP'] as const).filter(
    (code) => data.session.questionDistribution[code] > 0
  ).length;

  return (
    <main className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/riwayat"
          className="min-h-[40px] inline-flex items-center gap-1.5 text-sm font-semibold text-ink-600 hover:text-ink-900"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Kembali ke Riwayat Ujian</span>
        </Link>
        <Link
          to="/latihan"
          className="text-sm font-semibold text-brand-600 hover:text-brand-700 hover:underline"
        >
          Mulai Latihan Baru
        </Link>
      </div>

      <ScoreSummaryPanel session={data.session} onJumpToReview={scrollToReview} />

      <div ref={reviewAnchorRef} className="scroll-mt-20">
        <ReviewSection items={data.items} showSubjectSelect={activeSubjectCount > 1} />
      </div>
    </main>
  );
}
