import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  eyebrow?: string;
  action?: ReactNode;
}

export function PageHeader({ title, description, eyebrow, action }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-[var(--color-rule)] pb-5 animate-in">
      <div className="min-w-0">
        {eyebrow && (
          <div className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-[var(--color-ink-3)] mb-2">
            {eyebrow}
          </div>
        )}
        <h1
          className="truncate text-[1.75rem] sm:text-[2rem] font-medium leading-[1.1] tracking-[-0.015em] text-[var(--color-ink)]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 text-[0.875rem] text-[var(--color-ink-3)]">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
