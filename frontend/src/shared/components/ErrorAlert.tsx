import { AlertCircle } from 'lucide-react';
import { Button } from './Button';

interface ErrorAlertProps {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorAlert({
  message,
  onRetry,
  retryLabel = 'Coba Lagi',
}: ErrorAlertProps) {
  return (
    <div
      role="alert"
      className="p-4 rounded-xl bg-error-tint border border-error flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
    >
      <div className="flex items-start gap-2.5 text-[14px] leading-[20px] text-on-error-tint">
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-error" aria-hidden="true" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <Button variant="danger" size="sm" onClick={onRetry} className="self-start sm:self-center">
          {retryLabel}
        </Button>
      )}
    </div>
  );
}
