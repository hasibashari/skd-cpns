import type { SessionSummary } from '../../../shared/types/domain';

export function SessionStatusLabel({ session }: { session: SessionSummary }) {
  if (session.status !== 'FINISHED') {
    return (
      <span className="inline-flex items-center rounded-full bg-warning-tint text-on-warning-tint px-2.5 py-0.5 text-[12px] leading-[16px] font-medium whitespace-nowrap">
        Berlangsung
      </span>
    );
  }
  if (session.mode === 'SIMULATION') {
    return session.isPassed ? (
      <span className="inline-flex items-center rounded-full bg-success-tint text-on-success-tint px-2.5 py-0.5 text-[12px] leading-[16px] font-medium whitespace-nowrap">
        Lulus PG
      </span>
    ) : (
      <span className="inline-flex items-center rounded-full bg-error-tint text-on-error-tint px-2.5 py-0.5 text-[12px] leading-[16px] font-medium whitespace-nowrap">
        Belum Lulus
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-canvas text-on-surface-variant px-2.5 py-0.5 text-[12px] leading-[16px] font-medium whitespace-nowrap">
      Selesai
    </span>
  );
}
