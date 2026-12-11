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
      className="p-4 rounded-xl bg-danger-soft border border-danger/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
    >
      <div className="flex items-start gap-2.5 text-sm text-danger">
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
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
