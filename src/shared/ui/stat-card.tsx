import type { LucideIcon } from 'lucide-react';
import { cn } from '@/shared/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  icon?: LucideIcon;
  description?: string;
  trend?: { value: number; positive: boolean };
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  className?: string;
}

const variantRule: Record<NonNullable<StatCardProps['variant']>, string> = {
  default: 'before:bg-[var(--color-ink-3)]',
  success: 'before:bg-[var(--color-stamp)]',
  warning: 'before:bg-[var(--color-ochre)]',
  danger:  'before:bg-[var(--color-marker)]',
  info:    'before:bg-[var(--color-azure)]',
};

export function StatCard({
  title,
  value,
  icon: Icon,
  description,
  trend,
  variant = 'default',
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        'relative bg-[var(--color-sheet)] border border-[var(--color-rule)] rounded-[var(--radius)] px-5 py-4',
        'before:content-[""] before:absolute before:left-0 before:top-3 before:bottom-3 before:w-[2px] before:rounded-[1px]',
        variantRule[variant],
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.10em] text-[var(--color-ink-3)]">
          {title}
        </p>
        {Icon && (
          <Icon className="h-4 w-4 text-[var(--color-ink-4)] shrink-0" strokeWidth={1.5} />
        )}
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span
          className="font-medium tabular tracking-[-0.02em] text-[2rem] leading-none text-[var(--color-ink)]"
          style={{ fontFamily: 'var(--font-display)', fontOpticalSizing: 'auto' } as React.CSSProperties}
        >
          {value}
        </span>
        {trend && (
          <span
            className={cn(
              'font-mono text-[0.75rem] tabular',
              trend.positive ? 'text-[var(--color-stamp)]' : 'text-[var(--color-marker)]'
            )}
          >
            {trend.positive ? '↑' : '↓'} {Math.abs(trend.value)}%
          </span>
        )}
      </div>

      {description && (
        <p className="mt-2 text-[0.8125rem] text-[var(--color-ink-3)] leading-snug">
          {description}
        </p>
      )}
    </div>
  );
}
