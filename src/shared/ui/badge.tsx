import * as React from 'react';
import { cn } from '@/shared/lib/utils';

type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning';

const variantClasses: Record<BadgeVariant, string> = {
  default: 'border-transparent bg-[var(--color-primary)] text-white',
  secondary: 'border-transparent bg-[var(--color-muted)] text-[var(--color-foreground)]',
  destructive: 'border-transparent bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  outline: 'border-[var(--color-border)] text-[var(--color-muted-foreground)]',
  success: 'border-transparent bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  warning: 'border-transparent bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
};

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: BadgeVariant;
}

function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
}

export { Badge };
export type { BadgeProps };
