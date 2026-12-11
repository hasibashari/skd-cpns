import { useState } from 'react';
import { Link } from 'react-router-dom';
import { History, Trash2 } from 'lucide-react';
import { Button, buttonClasses } from '../../../shared/components/Button';
import { Dialog } from '../../../shared/components/Dialog';
import { EmptyState } from '../../../shared/components/EmptyState';
import { ErrorAlert } from '../../../shared/components/ErrorAlert';
import { CardSkeleton } from '../../../shared/components/Skeleton';
import type { SessionSummary } from '../../../shared/types/domain';
import { useAuth } from '../../auth';
import { HistoryTable } from '../components/HistoryTable';
import { useHistory } from '../hooks/useHistory';

type DeleteTarget =
  | { kind: 'single'; session: SessionSummary }
  | { kind: 'all' }
  | null;

export function HistoryPage() {
  const { mode, user } = useAuth();
  const {
    sessions,
    loading,
    error,
    actionError,
    deleting,
    reload,
    deleteSession,
    clearSessions,
  } = useHistory(`${mode}:${user?.id ?? 'guest'}`);

  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const ok =
      deleteTarget.kind === 'single'
        ? await deleteSession(deleteTarget.session.id)
        : await clearSessions();
    if (ok) {
      setDeleteTarget(null);
    }
  };

  return (
    <main className="mx-auto w-full max-w-[960px] px-4 md:px-8 py-6 md:py-8 flex flex-col gap-6">
      <header className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-outline">
        <h1 className="text-[24px] leading-[32px] tracking-[-0.3px] font-bold text-on-canvas">
          Riwayat
        </h1>

        {sessions.length > 0 && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setDeleteTarget({ kind: 'all' })}
            disabled={deleting}
            className="text-on-surface-variant hover:text-error hover:border-error hover:bg-error-tint"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Hapus Semua</span>
          </Button>
        )}
      </header>

      {actionError && <ErrorAlert message={actionError} />}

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
            <Link to="/" className={buttonClasses({ variant: 'primary', size: 'md' })}>
              Ke Beranda
            </Link>
          }
        />
      ) : (
        <HistoryTable
          sessions={sessions}
          onRequestDelete={(session) => setDeleteTarget({ kind: 'single', session })}
        />
      )}

      <Dialog
        open={deleteTarget !== null}
        title={deleteTarget?.kind === 'all' ? 'Hapus Semua Riwayat?' : 'Hapus Riwayat Ujian?'}
        onClose={() => setDeleteTarget(null)}
        closeDisabled={deleting}
        footer={
          <div className="flex items-center justify-end gap-2">
            <Button
              variant="secondary"
              size="md"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              size="md"
              loading={deleting}
              onClick={() => void handleConfirmDelete()}
            >
              Hapus
            </Button>
          </div>
        }
      >
        <p className="text-[14px] leading-[20px] text-on-surface-variant">
          {deleteTarget?.kind === 'all'
            ? `Seluruh ${sessions.length} riwayat sesi ujian beserta jawaban dan pembahasannya akan dihapus permanen.`
            : deleteTarget?.kind === 'single'
              ? `Riwayat "${deleteTarget.session.title}" beserta jawaban dan pembahasannya akan dihapus permanen.`
              : ''}
        </p>
      </Dialog>
    </main>
  );
}
