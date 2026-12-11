import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="bg-surface border border-border rounded-2xl p-8 sm:p-10 text-center flex flex-col items-center">
      {icon && (
        <div
          className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center mb-4"
          aria-hidden="true"
        >
          {icon}
        </div>
      )}
      <h2 className="text-lg font-bold text-ink-900">{title}</h2>
      <p className="mt-2 text-sm text-ink-600 max-w-md leading-relaxed">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
