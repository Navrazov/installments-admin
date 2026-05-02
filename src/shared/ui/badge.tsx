import * as React from 'react';
import { cn } from '@/shared/lib/utils';

type BadgeVariant = 'default' | 'destructive' | 'success' | 'warning' | 'info' | 'solid' | 'secondary' | 'outline';

const variantClasses: Record<BadgeVariant, string> = {
  default:
    'border border-[var(--color-rule)] text-[var(--color-ink-2)] bg-transparent',
  secondary:
    'bg-[var(--color-paper-2)] text-[var(--color-ink-2)] border border-transparent',
  outline:
    'border border-[var(--color-rule)] text-[var(--color-ink-3)] bg-transparent',
  destructive:
    'border border-[var(--color-marker)]/40 bg-[var(--color-marker-soft)] text-[var(--color-marker)]',
  success:
    'border border-[var(--color-stamp)]/40 bg-[var(--color-stamp-soft)] text-[var(--color-stamp)]',
  warning:
    'border border-[var(--color-ochre)]/40 bg-[var(--color-ochre-soft)] text-[var(--color-ochre)]',
  info:
    'border border-[var(--color-azure)]/40 bg-[var(--color-azure-soft)] text-[var(--color-azure)]',
  solid:
    'bg-[var(--color-ink)] text-[var(--color-paper)] border border-transparent',
};

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: BadgeVariant;
}

function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-1.5 px-1.5 h-5 rounded-[var(--radius-xs)]',
        'font-mono text-[0.6875rem] font-medium uppercase tracking-[0.04em] whitespace-nowrap',
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
}

export { Badge };
export type { BadgeProps };
