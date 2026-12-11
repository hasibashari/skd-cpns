export function SkeletonBlock({ className = 'h-4 w-full' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`rounded-xl bg-border/60 animate-pulse ${className}`}
    />
  );
}

export function CardSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div
      aria-hidden="true"
      className="bg-surface border border-border rounded-2xl p-5 sm:p-6 space-y-3"
    >
      <SkeletonBlock className="h-3.5 w-1/3" />
      <SkeletonBlock className="h-6 w-2/3" />
      {Array.from({ length: lines }).map((_, idx) => (
        <SkeletonBlock
          key={idx}
          className={`h-3.5 ${idx === lines - 1 ? 'w-3/4' : 'w-full'}`}
        />
      ))}
    </div>
  );
}
