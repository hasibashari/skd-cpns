import type { ReactNode } from 'react';
import { Dialog } from './Dialog';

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
 * - Mobile (<640px): slides up from bottom with grab handle, dvh height cap, and safe-area padding.
 * - Tablet/Desktop (>=640px): centered modal dialog.
 */
export function BottomSheet({
  desktopMaxWidthClass = 'sm:max-w-xl',
  ...rest
}: BottomSheetProps) {
  return (
    <Dialog
      {...rest}
      maxWidthClass={desktopMaxWidthClass}
      showGrabHandle
      closeLabel="Tutup panel"
    />
  );
}
