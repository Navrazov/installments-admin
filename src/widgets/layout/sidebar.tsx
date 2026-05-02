import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Building2,
  CreditCard,
  BarChart3,
  ScrollText,
  Settings,
  ChevronLeft,
  ChevronRight,
  Shield,
} from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { useAuth } from '@/app/providers/auth-provider';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Дашборд' },
  { to: '/partners', icon: Users, label: 'Партнёры', superAdminOnly: true },
  { to: '/organizations', icon: Building2, label: 'Организации' },
  { to: '/tariffs', icon: CreditCard, label: 'Тарифы' },
  { to: '/analytics', icon: BarChart3, label: 'Глобальная аналитика' },
  { to: '/audit', icon: ScrollText, label: 'Журнал действий' },
  { to: '/settings', icon: Settings, label: 'Настройки' },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN' || user?.role === 'super_admin';

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 flex h-screen flex-col border-r border-[var(--color-rule)] bg-[var(--color-sheet)] transition-all duration-300',
        collapsed ? 'w-[64px]' : 'w-[248px]'
      )}
    >
      {/* Logo */}
      <div className={cn(
        'flex h-14 items-center gap-3 border-b border-[var(--color-rule)] px-4',
        collapsed && 'justify-center px-3'
      )}>
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-ink)] text-[var(--color-paper)]">
          <Shield className="h-4 w-4" />
        </div>
        {!collapsed && (
          <div className="overflow-hidden">
            <h1
              className="font-display text-[1.125rem] font-medium leading-tight tracking-[-0.015em] text-[var(--color-ink)] truncate"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Админ
            </h1>
            <p className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-[var(--color-ink-4)]">
              Платформа
            </p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {navItems
          .filter((item) => !item.superAdminOnly || isSuperAdmin)
          .map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2 text-[0.8125rem] font-medium transition-colors duration-100',
                  collapsed && 'justify-center px-2',
                  isActive
                    ? 'nav-active-indicator text-[var(--color-ink)]'
                    : 'text-[var(--color-ink-3)] hover:bg-[var(--color-paper-2)]/60 hover:text-[var(--color-ink-2)]'
                )
              }
            >
              <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          ))}
      </nav>

      {/* Collapse toggle */}
      <div className="border-t border-[var(--color-rule)] p-2">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            'flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-[0.8125rem] text-[var(--color-ink-3)] hover:bg-[var(--color-paper-2)]/60 hover:text-[var(--color-ink-2)] transition-colors',
            collapsed && 'justify-center px-2'
          )}
        >
          {collapsed
            ? <ChevronRight className="h-4 w-4" />
            : <><ChevronLeft className="h-4 w-4" /><span>Свернуть</span></>
          }
        </button>
      </div>
    </aside>
  );
}
