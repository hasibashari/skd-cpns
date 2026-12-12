import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'practice' | 'exam' | 'inverse';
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
    'bg-primary text-on-primary hover:bg-primary-hover disabled:bg-primary/50',
  secondary:
    'bg-surface text-on-surface border border-outline hover:bg-canvas disabled:opacity-50',
  ghost:
    'bg-transparent text-on-surface-variant hover:bg-canvas hover:text-on-surface disabled:opacity-50',
  danger:
    'bg-error text-on-error hover:bg-error-hover disabled:opacity-50',
  practice:
    'bg-practice text-on-practice hover:bg-practice-hover disabled:opacity-50',
  exam:
    'bg-exam-navy text-on-exam-navy hover:bg-exam-navy/90 disabled:opacity-50',
  inverse:
    'bg-white text-exam-navy hover:bg-white/90 disabled:opacity-50',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[36px] px-3 py-1.5 text-[13px] leading-[18px] rounded-lg',
  md: 'min-h-[42px] px-4 py-2.5 text-[14px] leading-[20px] rounded-lg',
  lg: 'min-h-[44px] px-5 py-2.5 text-[14px] leading-[20px] rounded-lg',
};

export function buttonClasses({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
} = {}): string {
  return `inline-flex items-center justify-center gap-2 font-semibold transition-colors duration-100 ease-out cursor-pointer disabled:cursor-not-allowed whitespace-nowrap ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  disabled,
  className = '',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={buttonClasses({ variant, size, fullWidth, className })}
      {...rest}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />}
      {children}
    </button>
  );
}
