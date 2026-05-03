import { AlertTriangle, X } from 'lucide-react';
import { Button } from '@/shared/ui/button';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'default';
  isLoading?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = 'Подтвердить',
  cancelText = 'Отмена',
  variant = 'default',
  isLoading,
}: ConfirmDialogProps) {
  if (!open) return null;

  const iconBg =
    variant === 'danger'
      ? 'bg-[var(--color-marker-soft)] text-[var(--color-marker)]'
      : 'bg-[var(--color-ochre-soft)] text-[var(--color-ochre)]';

  const confirmVariant =
    variant === 'danger' ? 'destructive' :
    variant === 'warning' ? 'secondary' : 'default';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="fixed inset-0 bg-[rgb(26_23_20_/_0.32)] backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        className="relative z-10 w-full max-w-md rounded-[var(--radius-lg)] bg-[var(--color-card)] border border-[var(--color-border)] p-6 shadow-[var(--shadow-xl)] animate-in"
      >
        <button
          onClick={onClose}
          aria-label="Закрыть"
          className="absolute top-4 right-4 rounded-[var(--radius-xs)] p-1 text-[var(--color-muted-foreground)] transition-colors hover:bg-[var(--color-muted)] hover:text-[var(--color-foreground)]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-start gap-4">
          {variant !== 'default' && (
            <div className={`rounded-full p-2 shrink-0 ${iconBg}`}>
              <AlertTriangle className="h-5 w-5" />
            </div>
          )}
          <div className="flex-1 pr-6">
            <h3 className="text-lg font-semibold text-[var(--color-foreground)]">{title}</h3>
            <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">{description}</p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            {cancelText}
          </Button>
          <Button variant={confirmVariant} onClick={onConfirm} disabled={isLoading}>
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Загрузка...
              </span>
            ) : (
              confirmText
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
