import { Link } from 'react-router-dom';
import { ArrowRight, History } from 'lucide-react';
import { Card } from '../../../shared/components/Card';
import { EmptyState } from '../../../shared/components/EmptyState';
import { SkeletonBlock } from '../../../shared/components/Skeleton';
import type { SessionSummary } from '../../../shared/types/domain';
import { formatDateTimeId } from '../../../shared/utils/formatters';
import { SessionStatusLabel } from '../../history';

interface RecentActivityListProps {
  sessions: SessionSummary[];
  loading: boolean;
}

export function RecentActivityList({ sessions, loading }: RecentActivityListProps) {
  const recent = sessions.slice(0, 3);

  return (
    <section className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-bold text-ink-900">Aktivitas Terbaru</h2>
          <p className="mt-1 text-sm text-ink-600">
            Akses cepat ke hasil ujian dan pembahasan sesi terakhir Anda.
          </p>
        </div>
        {sessions.length > 0 && (
          <Link
            to="/riwayat"
            className="text-sm font-semibold text-brand-600 hover:text-brand-700 hover:underline whitespace-nowrap shrink-0"
          >
            Semua Riwayat
          </Link>
        )}
      </div>

      {loading ? (
        <Card className="space-y-4">
          <SkeletonBlock className="h-12 w-full" />
          <SkeletonBlock className="h-12 w-full" />
        </Card>
      ) : recent.length === 0 ? (
        <EmptyState
          icon={<History className="w-6 h-6" />}
          title="Belum ada aktivitas latihan"
          description="Sesi simulasi atau latihan submateri yang Anda kerjakan akan tercatat otomatis di sini beserta skor dan pembahasannya."
          action={
            <Link
              to="/latihan"
              className="min-h-[44px] px-5 py-2.5 inline-flex items-center gap-2 text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 rounded-[12px]"
            >
              <span>Mulai Latihan Pertama</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          }
        />
      ) : (
        <Card padded={false} className="divide-y divide-border overflow-hidden">
          {recent.map((s) => (
            <div
              key={s.id}
              className="p-4 sm:px-6 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-canvas/60 transition-colors"
            >
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-600 font-mono tabular-nums">
                  <span>{formatDateTimeId(s.finishedAt || s.startedAt)}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {s.answeredCount}/{s.totalQuestions} terjawab
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-semibold text-ink-900 truncate">
                  {s.title}
                </h3>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                <div className="flex items-center gap-3">
                  {s.status === 'FINISHED' && (
                    <span className="text-sm font-bold text-ink-900 font-mono tabular-nums">
                      Skor {s.totalScore}
                    </span>
                  )}
                  <SessionStatusLabel session={s} />
                </div>

                <Link
                  to={s.status === 'FINISHED' ? `/hasil/${s.id}` : `/ujian/${s.id}`}
                  className={`min-h-[40px] px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-[10px] whitespace-nowrap inline-flex items-center ${
                    s.status === 'FINISHED'
                      ? 'text-brand-700 bg-brand-50 hover:bg-brand-100'
                      : 'text-white bg-brand-600 hover:bg-brand-700'
                  }`}
                >
                  {s.status === 'FINISHED' ? 'Pembahasan' : 'Lanjutkan'}
                </Link>
              </div>
            </div>
          ))}
        </Card>
      )}
    </section>
  );
}
