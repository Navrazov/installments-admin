import * as React from 'react';
import { cn } from '@/shared/lib/utils';

type ButtonVariant = 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
type ButtonSize = 'default' | 'sm' | 'lg' | 'icon';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

const variantClasses: Record<ButtonVariant, string> = {
  default:
    'bg-[var(--color-ink)] text-[var(--color-paper)] hover:bg-[var(--color-primary-hover)]',
  destructive:
    'bg-[var(--color-marker)] text-[var(--color-paper)] hover:bg-[#a82c17]',
  outline:
    'border border-[var(--color-rule)] bg-transparent text-[var(--color-ink)] hover:bg-[var(--color-paper-2)] hover:border-[var(--color-rule-strong)]',
  secondary:
    'bg-[var(--color-paper-2)] text-[var(--color-ink)] hover:bg-[var(--color-rule)]',
  ghost:
    'bg-transparent text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)]',
  link:
    'bg-transparent text-[var(--color-ink)] underline underline-offset-4 decoration-[var(--color-rule-strong)] hover:decoration-[var(--color-ink)] px-0',
};

const sizeClasses: Record<ButtonSize, string> = {
  default: 'h-9 px-3.5 text-sm rounded-[var(--radius-sm)]',
  sm:      'h-8 px-3 text-[0.8125rem] rounded-[var(--radius-xs)]',
  lg:      'h-11 px-5 text-[0.9375rem] rounded-[var(--radius)]',
  icon:    'h-9 w-9 rounded-[var(--radius-sm)]',
};

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium select-none',
        'transition-colors duration-100',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        'focus-visible:ring-[var(--color-ink)] focus-visible:ring-offset-[var(--color-paper)]',
        'disabled:pointer-events-none disabled:opacity-40 active:translate-y-px',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    />
  )
);
Button.displayName = 'Button';

export { Button };
export type { ButtonProps };
