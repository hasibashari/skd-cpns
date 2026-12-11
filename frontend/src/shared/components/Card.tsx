import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padded?: boolean;
  interactive?: boolean;
  variant?: 'default' | 'sheet' | 'hero';
}

const VARIANT_CLASSES: Record<NonNullable<CardProps['variant']>, string> = {
  default: 'bg-surface border border-outline rounded-xl',
  sheet: 'bg-surface border border-outline rounded-lg',
  hero: 'bg-primary-tint/50 border border-primary/30 rounded-xl',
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
        padded ? 'p-4 sm:p-6' : ''
      } ${
        interactive
          ? 'transition-colors duration-100 ease-out hover:border-primary hover:bg-primary-tint'
          : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
