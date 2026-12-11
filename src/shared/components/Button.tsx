import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-600 text-white hover:bg-brand-700 active:scale-[0.99] disabled:bg-brand-600/50',
  secondary:
    'bg-surface text-ink-900 border border-border hover:bg-canvas active:scale-[0.99] disabled:opacity-50',
  ghost:
    'bg-transparent text-ink-600 hover:bg-brand-50 hover:text-brand-700 disabled:opacity-50',
  danger:
    'bg-danger text-white hover:bg-red-800 active:scale-[0.99] disabled:opacity-50',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[40px] px-3.5 py-2 text-xs sm:text-sm rounded-[10px]',
  md: 'min-h-[44px] px-4 py-2.5 text-sm rounded-[12px]',
  lg: 'min-h-[48px] px-5 py-3 text-sm sm:text-base rounded-[12px]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  disabled,
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap transition-colors transition-transform cursor-pointer disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant]
      } ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
}
