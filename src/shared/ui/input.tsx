import * as React from 'react';
import { cn } from '@/shared/lib/utils';

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        'flex h-9 w-full rounded-[var(--radius-sm)] border border-[var(--color-rule)] bg-[var(--color-sheet)]',
        'px-3 py-2 text-[0.875rem] text-[var(--color-ink)]',
        'placeholder:text-[var(--color-ink-4)]',
        'hover:border-[var(--color-rule-strong)]',
        'focus:outline-none focus:border-[var(--color-ink)] focus:shadow-[0_0_0_3px_rgb(26_23_20/0.08)]',
        'disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-[var(--color-paper-2)]',
        (type === 'number' || type === 'tel') && 'font-mono tabular',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';

export { Input };
