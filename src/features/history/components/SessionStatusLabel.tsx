import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import type { SessionSummary } from '../../../shared/types/domain';

export function SessionStatusLabel({ session }: { session: SessionSummary }) {
  if (session.status !== 'FINISHED') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-warning whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Berlangsung</span>
      </span>
    );
  }
  if (session.mode === 'SIMULATION') {
    return session.isPassed ? (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-success whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Memenuhi PG</span>
      </span>
    ) : (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-danger whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Belum Memenuhi</span>
      </span>
    );
  }
  return <span className="text-xs font-semibold text-ink-600 whitespace-nowrap">Selesai</span>;
}
