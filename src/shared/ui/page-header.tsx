import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-6 animate-in">
      <div>
        <h1 className="text-2xl font-bold text-[var(--color-foreground)]">{title}</h1>
        {description && (
          <p className="text-sm text-[var(--color-muted-foreground)] mt-1">{description}</p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
