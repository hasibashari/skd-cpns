import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import type { SessionSummary } from '../../../shared/types/domain';

export function SessionStatusLabel({ session }: { session: SessionSummary }) {
  if (session.status !== 'FINISHED') {
    return (
      <span className="inline-flex items-center gap-1.5 text-[12px] leading-[16px] font-semibold text-warning whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Berlangsung</span>
      </span>
    );
  }
  if (session.mode === 'SIMULATION') {
    return session.isPassed ? (
      <span className="inline-flex items-center gap-1.5 text-[12px] leading-[16px] font-semibold text-success whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Lulus PG</span>
      </span>
    ) : (
      <span className="inline-flex items-center gap-1.5 text-[12px] leading-[16px] font-semibold text-error whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Belum Lulus</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] leading-[16px] font-medium text-on-surface-variant whitespace-nowrap">
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-practice" aria-hidden="true" />
      <span>Selesai</span>
    </span>
  );
}
