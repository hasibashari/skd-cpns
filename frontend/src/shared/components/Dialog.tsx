import { useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useFocusTrap } from '../hooks/useFocusTrap';

interface DialogProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  closeDisabled?: boolean;
  maxWidthClass?: string;
  footer?: ReactNode;
  children: ReactNode;
}

export function Dialog({
  open,
  title,
  subtitle,
  onClose,
  closeDisabled = false,
  maxWidthClass = 'max-w-md',
  footer,
  children,
}: DialogProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  useFocusTrap(open, panelRef, onClose, closeDisabled);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-900/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !closeDisabled) onClose();
      }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className={`bg-surface w-full ${maxWidthClass} rounded-2xl border border-border shadow-xl overflow-hidden flex flex-col max-h-[90vh] focus:outline-none`}
      >
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-border flex items-start justify-between gap-4">
          <div className="min-w-0">
            {subtitle && (
              <p className="text-xs font-medium text-ink-600">{subtitle}</p>
            )}
            <h2
              id="app-dialog-title"
              className="mt-0.5 text-lg sm:text-xl font-bold text-ink-900"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={closeDisabled}
            aria-label="Tutup dialog"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 inline-flex items-center justify-center text-ink-600 hover:text-ink-900 rounded-xl hover:bg-canvas disabled:opacity-40 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 sm:px-6 py-5 overflow-y-auto flex-1">{children}</div>

        {footer && (
          <div className="px-5 sm:px-6 py-4 bg-canvas border-t border-border pb-safe">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
