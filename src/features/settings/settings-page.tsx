import { Moon, Sun, Monitor, User, Shield, Lock, Info } from 'lucide-react';
import { useAuth } from '../../providers/auth-provider';
import { useTheme } from '../../providers/theme-provider';
import { PageHeader } from '../../components/shared/page-header';
import { cn } from '../../lib/utils';

export function SettingsPage() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();

  const roleName = (user?.role === 'SUPER_ADMIN' || user?.role === 'super_admin') ? 'Супер-администратор' : 'Админ-партнёр';

  const themeOptions = [
    { value: 'light' as const, label: 'Светлая', icon: Sun },
    { value: 'dark' as const, label: 'Тёмная', icon: Moon },
    { value: 'system' as const, label: 'Системная', icon: Monitor },
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title="Настройки"
        description="Управление профилем и параметрами"
      />

      {/* Profile */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <User className="h-5 w-5 text-indigo-500" />
          Профиль
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-[var(--color-muted-foreground)] mb-1">Имя</label>
            <input
              type="text"
              value={user?.firstName || ''}
              readOnly
              className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] px-4 py-2.5 text-sm cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--color-muted-foreground)] mb-1">Фамилия</label>
            <input
              type="text"
              value={user?.lastName || ''}
              readOnly
              className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] px-4 py-2.5 text-sm cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--color-muted-foreground)] mb-1">Email</label>
            <input
              type="email"
              value={user?.email || ''}
              readOnly
              className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] px-4 py-2.5 text-sm cursor-not-allowed"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--color-muted-foreground)] mb-1">Роль</label>
            <div className="flex items-center gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-muted)] px-4 py-2.5">
              <Shield className="h-4 w-4 text-indigo-500" />
              <span className="text-sm">{roleName}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Change password */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Lock className="h-5 w-5 text-indigo-500" />
          Смена пароля
        </h3>
        <div className="space-y-4 max-w-md">
          <div>
            <label className="block text-xs text-[var(--color-muted-foreground)] mb-1">
              Текущий пароль
            </label>
            <input
              type="password"
              placeholder="Введите текущий пароль"
              className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--color-muted-foreground)] mb-1">
              Новый пароль
            </label>
            <input
              type="password"
              placeholder="Введите новый пароль"
              className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--color-muted-foreground)] mb-1">
              Подтвердите новый пароль
            </label>
            <input
              type="password"
              placeholder="Повторите новый пароль"
              className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>
          <button className="px-4 py-2.5 text-sm font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 transition-colors">
            Сохранить пароль
          </button>
        </div>
      </div>

      {/* Theme */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
        <h3 className="text-lg font-semibold mb-4">Тема оформления</h3>
        <div className="flex gap-3">
          {themeOptions.map((option) => {
            const Icon = option.icon;
            const isActive = theme === option.value;
            return (
              <button
                key={option.value}
                onClick={() => setTheme(option.value)}
                className={cn(
                  'flex items-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-all',
                  isActive
                    ? 'border-indigo-500 bg-indigo-500/10 text-indigo-600'
                    : 'border-[var(--color-border)] hover:border-indigo-500/50 hover:bg-[var(--color-muted)]'
                )}
              >
                <Icon className="h-4 w-4" />
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Platform info */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Info className="h-5 w-5 text-indigo-500" />
          Информация о платформе
        </h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-[var(--color-border)]">
            <span className="text-sm text-[var(--color-muted-foreground)]">Версия</span>
            <span className="text-sm font-medium">1.0.0</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-[var(--color-border)]">
            <span className="text-sm text-[var(--color-muted-foreground)]">API</span>
            <span className="text-sm font-mono">http://localhost:3001/api</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-[var(--color-border)]">
            <span className="text-sm text-[var(--color-muted-foreground)]">Среда</span>
            <span className="text-sm font-medium">Development</span>
          </div>
          <div className="flex items-center justify-between py-2">
            <span className="text-sm text-[var(--color-muted-foreground)]">Админ-панель</span>
            <span className="text-sm font-mono">http://localhost:5174</span>
          </div>
        </div>
      </div>
    </div>
  );
}
