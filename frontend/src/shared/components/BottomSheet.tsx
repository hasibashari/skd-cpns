import { useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { useFocusTrap } from '../hooks/useFocusTrap';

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
 * - Mobile (<640px): slides up from bottom with rounded-t-2xl border & safe area padding.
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
  const panelRef = useRef<HTMLDivElement | null>(null);
  useFocusTrap(open, panelRef, onClose, closeDisabled);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-on-canvas/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-sheet-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !closeDisabled) onClose();
      }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className={`bg-surface w-full ${desktopMaxWidthClass} rounded-t-2xl sm:rounded-xl border-t sm:border border-outline overflow-hidden flex flex-col max-h-[88vh] focus:outline-none`}
      >
        <div className="px-4 sm:px-6 py-4 border-b border-outline flex items-center justify-between gap-4">
          <div className="min-w-0">
            {subtitle && (
              <p className="text-[12px] font-medium text-on-surface-variant">{subtitle}</p>
            )}
            <h2
              id="app-sheet-title"
              className="text-[16px] leading-[24px] font-semibold text-on-surface"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={closeDisabled}
            aria-label="Tutup panel"
            className="min-h-[36px] min-w-[36px] -mr-1 inline-flex items-center justify-center text-on-surface-variant hover:text-on-surface rounded-lg hover:bg-canvas disabled:opacity-40 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-4 sm:px-6 py-4 sm:py-5 overflow-y-auto flex-1">{children}</div>

        {footer && (
          <div className="px-4 sm:px-6 py-4 bg-canvas border-t border-outline pb-safe">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
