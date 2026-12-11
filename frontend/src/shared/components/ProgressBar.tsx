interface ProgressBarProps {
  value: number;
  max: number;
  threshold?: number | null;
  tone?: 'brand' | 'success' | 'danger' | 'warning';
  label: string;
}

const TONE_CLASS: Record<NonNullable<ProgressBarProps['tone']>, string> = {
  brand: 'bg-brand-600',
  success: 'bg-success',
  danger: 'bg-danger',
  warning: 'bg-warning',
};

export function ProgressBar({
  value,
  max,
  threshold = null,
  tone = 'brand',
  label,
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 1;
  const pct = Math.max(0, Math.min(100, Math.round((value / safeMax) * 100)));
  const thresholdPct =
    threshold !== null && max > 0
      ? Math.max(0, Math.min(100, Math.round((threshold / safeMax) * 100)))
      : null;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className="relative h-2.5 w-full rounded-full bg-canvas border border-border/60 overflow-hidden"
    >
      <div
        className={`h-full rounded-full transition-all ${TONE_CLASS[tone]}`}
        style={{ width: `${pct}%` }}
      />
      {thresholdPct !== null && (
        <div
          title={`Ambang batas ${threshold}`}
          aria-hidden="true"
          className="absolute top-0 bottom-0 w-0.5 bg-ink-900"
          style={{ left: `${thresholdPct}%` }}
        />
      )}
    </div>
  );
}
