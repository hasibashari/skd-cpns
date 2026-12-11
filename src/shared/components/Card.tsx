import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padded?: boolean;
  interactive?: boolean;
}

export function Card({
  children,
  padded = true,
  interactive = false,
  className = '',
  ...rest
}: CardProps) {
  return (
    <div
      className={`bg-surface border border-border rounded-2xl ${
        padded ? 'p-5 sm:p-6' : ''
      } ${
        interactive
          ? 'transition-colors hover:border-brand-600/40 hover:bg-brand-50/20'
          : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
