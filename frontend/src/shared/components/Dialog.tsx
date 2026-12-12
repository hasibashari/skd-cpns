import { useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useFocusTrap } from '../hooks/useFocusTrap';

export interface DialogProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  closeDisabled?: boolean;
  maxWidthClass?: string;
  showGrabHandle?: boolean;
  closeLabel?: string;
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
  showGrabHandle = false,
  closeLabel = 'Tutup dialog',
  footer,
  children,
}: DialogProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const titleId = useId();
  useFocusTrap(open, panelRef, onClose, closeDisabled);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-on-canvas/45 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget && !closeDisabled) onClose();
      }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className={`bg-surface w-full ${maxWidthClass} rounded-t-2xl sm:rounded-xl border-t sm:border border-outline shadow-lg overflow-hidden flex flex-col max-h-[90dvh] sm:max-h-[85dvh] focus:outline-none`}
      >
        {showGrabHandle && (
          <div className="sm:hidden pt-2.5 pb-0.5 flex justify-center shrink-0" aria-hidden="true">
            <span className="w-9 h-1 rounded-full bg-outline" />
          </div>
        )}

        <div
          className={`px-4 sm:px-6 ${
            showGrabHandle ? 'pt-3 pb-3.5 sm:py-4' : 'py-4'
          } border-b border-outline flex items-start justify-between gap-3 shrink-0`}
        >
          <div className="min-w-0">
            {subtitle && (
              <p className="text-[12px] leading-[16px] font-medium text-on-surface-variant">
                {subtitle}
              </p>
            )}
            <h2
              id={titleId}
              className="mt-0.5 text-[17px] sm:text-[18px] leading-[24px] font-semibold text-on-surface"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={closeDisabled}
            aria-label={closeLabel}
            className="min-h-[36px] min-w-[36px] -mr-1.5 -mt-0.5 inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface rounded-lg hover:bg-canvas disabled:opacity-40 cursor-pointer shrink-0 transition-colors duration-100 ease-out"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-4 sm:px-6 py-4 sm:py-5 overflow-y-auto flex-1 min-h-0 overscroll-contain">
          {children}
        </div>

        {footer && (
          <div className="px-4 sm:px-6 pt-3.5 sm:pt-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:pb-4 bg-canvas border-t border-outline shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
