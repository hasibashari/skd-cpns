import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="bg-surface border border-outline rounded-xl p-8 sm:p-10 text-center flex flex-col items-center">
      {icon && (
        <div
          className="w-11 h-11 rounded-lg bg-primary-tint text-on-primary-tint flex items-center justify-center mb-4"
          aria-hidden="true"
        >
          {icon}
        </div>
      )}
      <h2 className="text-[16px] leading-[24px] font-semibold text-on-surface">{title}</h2>
      <p className="mt-1.5 text-[14px] leading-[20px] text-on-surface-variant max-w-md">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
