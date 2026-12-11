import { Link } from 'react-router-dom';
import { ArrowRight, History } from 'lucide-react';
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
    <main className="max-w-[1200px] mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs sm:text-sm font-medium text-ink-600">
            {mode === 'USER' && user
              ? `Akun Terdaftar · ${user.email}`
              : 'Mode Tamu · Tersimpan pada peramban ini'}
          </p>
          <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-ink-900">
            Riwayat Ujian & Pembahasan
          </h1>
        </div>

        {mode === 'GUEST' && (
          <Link
            to="/masuk"
            className="self-start sm:self-auto text-sm font-semibold text-brand-600 hover:text-brand-700 hover:underline whitespace-nowrap"
          >
            Masuk untuk riwayat permanen
          </Link>
        )}
      </div>

      {loading ? (
        <div className="space-y-4">
          <CardSkeleton lines={2} />
          <CardSkeleton lines={2} />
        </div>
      ) : error ? (
        <ErrorAlert message={error} onRetry={() => void reload()} retryLabel="Coba Lagi" />
      ) : sessions.length === 0 ? (
        <EmptyState
          icon={<History className="w-6 h-6" />}
          title="Belum ada riwayat ujian"
          description="Mulai Simulasi CAT Penuh 110 soal atau pilih Latihan per Subtes untuk melihat skor dan pembahasan di sini."
          action={
            <Link
              to="/simulasi"
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-brand-600 rounded-xl hover:bg-brand-700"
            >
              <span>Mulai Simulasi CAT</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          }
        />
      ) : (
        <HistoryTable sessions={sessions} />
      )}
    </main>
  );
}
