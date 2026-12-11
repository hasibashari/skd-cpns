import { Link } from 'react-router-dom';
import { History } from 'lucide-react';
import { EmptyState } from '../../../shared/components/EmptyState';
import { ErrorAlert } from '../../../shared/components/ErrorAlert';
import { CardSkeleton } from '../../../shared/components/Skeleton';
import { useAuth } from '../../auth';
import { HistoryTable } from '../components/HistoryTable';
import { useHistory } from '../hooks/useHistory';

export function HistoryPage() {
  const { mode, user } = useAuth();
  const { sessions, loading, error, reload } = useHistory(`${mode}:${user?.id ?? 'guest'}`);

  return (
    <main className="mx-auto w-full max-w-[960px] px-4 md:px-8 py-6 md:py-8 flex flex-col gap-6">
      <header className="flex items-center justify-between gap-4 pb-4 border-b border-outline">
        <h1 className="text-[24px] leading-[32px] tracking-[-0.3px] font-bold text-on-canvas">
          Riwayat
        </h1>

        {mode === 'GUEST' ? (
          <Link
            to="/masuk"
            state={{ from: '/riwayat' }}
            className="text-[14px] leading-[20px] font-semibold text-on-surface-variant hover:text-primary transition-colors duration-100 ease-out"
          >
            Masuk
          </Link>
        ) : (
          user && (
            <span className="text-[13px] leading-[18px] text-on-surface-variant truncate max-w-[200px]">
              {user.email}
            </span>
          )
        )}
      </header>

      {loading ? (
        <div className="flex flex-col gap-4">
          <CardSkeleton lines={2} />
          <CardSkeleton lines={2} />
        </div>
      ) : error ? (
        <ErrorAlert message={error} onRetry={() => void reload()} retryLabel="Coba Lagi" />
      ) : sessions.length === 0 ? (
        <EmptyState
          icon={<History className="w-5 h-5" />}
          title="Belum ada riwayat ujian"
          description="Mulai Simulasi CAT atau Latihan Cepat dari Beranda untuk melihat skor dan pembahasan di sini."
          action={
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-lg bg-primary text-on-primary px-4 py-2.5 text-[14px] leading-[20px] font-semibold hover:bg-primary-hover transition-colors duration-100 ease-out whitespace-nowrap"
            >
              Ke Beranda
            </Link>
          }
        />
      ) : (
        <HistoryTable sessions={sessions} />
      )}
    </main>
  );
}
