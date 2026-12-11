import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface BottomSheetProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  closeDisabled?: boolean;
  desktopMaxWidthClass?: string;
  footer?: ReactNode;
  children: ReactNode;
}

/**
 * Responsive BottomSheet:
 * - Mobile (<640px): slides up from bottom with rounded-t-3xl grab handle & safe area padding.
 * - Tablet/Desktop (>=640px): presents as centered modal dialog.
 */
export function BottomSheet({
  open,
  title,
  subtitle,
  onClose,
  closeDisabled = false,
  desktopMaxWidthClass = 'sm:max-w-xl',
  footer,
  children,
}: BottomSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !closeDisabled) {
        onClose();
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose, closeDisabled]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-ink-900/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-sheet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !closeDisabled) onClose();
      }}
    >
      <div
        className={`bg-surface w-full ${desktopMaxWidthClass} rounded-t-[24px] sm:rounded-[20px] border-t sm:border border-border shadow-xl overflow-hidden flex flex-col max-h-[88vh]`}
      >
        <div className="sm:hidden flex justify-center pt-3 pb-1" aria-hidden="true">
          <span className="w-10 h-1.5 rounded-full bg-border" />
        </div>

        <div className="px-5 sm:px-6 pt-3 pb-4 sm:py-5 border-b border-border flex items-start justify-between gap-4">
          <div className="min-w-0">
            {subtitle && (
              <p className="text-xs font-medium text-ink-600">{subtitle}</p>
            )}
            <h2
              id="app-sheet-title"
              className="mt-0.5 text-lg sm:text-xl font-bold text-ink-900"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={closeDisabled}
            aria-label="Tutup panel"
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
