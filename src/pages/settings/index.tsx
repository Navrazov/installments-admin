import { Moon, Sun, Monitor, User, Shield, Lock, Info } from 'lucide-react';
import { useAuth } from '@/app/providers/auth-provider';
import { useTheme } from '@/app/providers/theme-provider';
import { PageHeader } from '@/shared/ui/page-header';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { cn } from '@/shared/lib/utils';

export function SettingsPage() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();

  const roleName =
    user?.role === 'SUPER_ADMIN' || user?.role === 'super_admin'
      ? 'Супер-администратор'
      : 'Админ-партнёр';

  const themeOptions = [
    { value: 'light' as const,  label: 'Светлая',  icon: Sun },
    { value: 'dark' as const,   label: 'Тёмная',   icon: Moon },
    { value: 'system' as const, label: 'Системная', icon: Monitor },
  ];

  return (
    <div className="space-y-6 max-w-2xl animate-in">
      <PageHeader
        eyebrow="Система"
        title="Настройки"
        description="Профиль и параметры панели"
      />

      {/* Profile */}
      <div className="rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] p-6">
        <div className="section-mark mb-5">
          <User className="h-3.5 w-3.5" strokeWidth={1.5} />
          Профиль
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label className="block font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-[var(--color-ink-3)] mb-1.5">
              Имя
            </Label>
            <Input
              type="text"
              value={user?.firstName || ''}
              readOnly
              className="bg-[var(--color-paper-2)] cursor-not-allowed"
            />
          </div>
          <div>
            <Label className="block font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-[var(--color-ink-3)] mb-1.5">
              Фамилия
            </Label>
            <Input
              type="text"
              value={user?.lastName || ''}
              readOnly
              className="bg-[var(--color-paper-2)] cursor-not-allowed"
            />
          </div>
          <div>
            <Label className="block font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-[var(--color-ink-3)] mb-1.5">
              Email
            </Label>
            <Input
              type="email"
              value={user?.email || ''}
              readOnly
              className="bg-[var(--color-paper-2)] cursor-not-allowed"
            />
          </div>
          <div>
            <Label className="block font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-[var(--color-ink-3)] mb-1.5">
              Роль
            </Label>
            <div className="flex items-center gap-2 h-9 rounded-[var(--radius-sm)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] px-3">
              <Shield className="h-3.5 w-3.5 text-[var(--color-ink-3)]" strokeWidth={1.5} />
              <span className="text-[0.875rem] text-[var(--color-ink-2)]">{roleName}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Change password */}
      <div className="rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] p-6">
        <div className="section-mark mb-5">
          <Lock className="h-3.5 w-3.5" strokeWidth={1.5} />
          Смена пароля
        </div>
        <div className="space-y-4 max-w-sm">
          <div>
            <Label className="block font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-[var(--color-ink-3)] mb-1.5">
              Текущий пароль
            </Label>
            <Input type="password" placeholder="Введите текущий пароль" />
          </div>
          <div>
            <Label className="block font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-[var(--color-ink-3)] mb-1.5">
              Новый пароль
            </Label>
            <Input type="password" placeholder="Введите новый пароль" />
          </div>
          <div>
            <Label className="block font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-[var(--color-ink-3)] mb-1.5">
              Подтверждение
            </Label>
            <Input type="password" placeholder="Повторите новый пароль" />
          </div>
          <Button>Сохранить пароль</Button>
        </div>
      </div>

      {/* Theme */}
      <div className="rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] p-6">
        <div className="section-mark mb-5">Тема оформления</div>
        <div className="flex gap-2">
          {themeOptions.map((option) => {
            const Icon = option.icon;
            const isActive = theme === option.value;
            return (
              <Button
                key={option.value}
                variant={isActive ? 'secondary' : 'outline'}
                size="sm"
                onClick={() => setTheme(option.value)}
                className={cn(
                  isActive && 'border border-[var(--color-rule-strong)]'
                )}
              >
                <Icon className="h-4 w-4" strokeWidth={1.5} />
                {option.label}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Platform info */}
      <div className="rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] p-6">
        <div className="section-mark mb-5">
          <Info className="h-3.5 w-3.5" strokeWidth={1.5} />
          Информация о платформе
        </div>
        <div className="space-y-0 divide-y divide-[var(--color-rule)]">
          {[
            { label: 'Версия',       value: '1.0.0',                       mono: false },
            { label: 'API',          value: 'http://localhost:3001/api',    mono: true  },
            { label: 'Среда',        value: 'Development',                  mono: false },
            { label: 'Админ-панель', value: 'http://localhost:5174',        mono: true  },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between py-2.5">
              <span className="font-mono text-[0.75rem] uppercase tracking-[0.06em] text-[var(--color-ink-3)]">
                {row.label}
              </span>
              <span className={row.mono
                ? 'font-mono text-[0.8125rem] text-[var(--color-ink-2)]'
                : 'text-[0.875rem] font-medium text-[var(--color-ink)]'
              }>
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
