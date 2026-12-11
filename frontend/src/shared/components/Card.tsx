import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padded?: boolean;
  interactive?: boolean;
  variant?: 'default' | 'sheet' | 'hero';
}

const VARIANT_CLASSES: Record<NonNullable<CardProps['variant']>, string> = {
  default: 'bg-surface border border-border rounded-xl',
  sheet: 'bg-surface border border-border rounded-lg',
  hero: 'bg-surface border border-border rounded-2xl',
};

export function Card({
  children,
  padded = true,
  interactive = false,
  variant = 'default',
  className = '',
  ...rest
}: CardProps) {
  return (
    <div
      className={`${VARIANT_CLASSES[variant]} ${
        padded ? 'p-5 sm:p-6' : ''
      } ${
        interactive
          ? 'hover:border-brand-600/45 hover:bg-brand-50/20'
          : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
