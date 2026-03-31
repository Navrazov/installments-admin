import type { LucideIcon } from 'lucide-react';
import { cn } from '@/shared/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: { value: number; positive: boolean };
  className?: string;
}

export function StatCard({ title, value, icon: Icon, description, trend, className }: StatCardProps) {
  return (
    <div
      className={cn(
        'rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 shadow-sm hover:shadow-md transition-all duration-200',
        className
      )}
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[var(--color-muted-foreground)]">{title}</p>
        <div className="rounded-lg bg-[var(--color-primary)]/10 p-2">
          <Icon className="h-5 w-5 text-[var(--color-primary)]" />
        </div>
      </div>
      <div className="mt-3">
        <p className="text-3xl font-bold text-[var(--color-foreground)]">{value}</p>
        {trend && (
          <p
            className={cn(
              'text-xs mt-1 font-medium',
              trend.positive ? 'text-[var(--color-success)]' : 'text-[var(--color-destructive)]'
            )}
          >
            {trend.positive ? '+' : ''}{trend.value}% за месяц
          </p>
        )}
        {description && (
          <p className="text-xs text-[var(--color-muted-foreground)] mt-1">{description}</p>
        )}
      </div>
    </div>
  );
}
