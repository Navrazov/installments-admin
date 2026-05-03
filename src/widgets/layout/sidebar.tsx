import { useEffect, useRef, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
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
  ChevronUp,
  Shield,
  SunMoon,
  LogOut,
  User as UserIcon,
} from 'lucide-react';
import { cn, getInitials } from '@/shared/lib/utils';
import { useAuth } from '@/app/providers/auth-provider';
import { useTheme } from '@/app/providers/theme-provider';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Дашборд' },
  { to: '/partners', icon: Users, label: 'Партнёры', superAdminOnly: true },
  { to: '/organizations', icon: Building2, label: 'Организации' },
  { to: '/tariffs', icon: CreditCard, label: 'Тарифы' },
  { to: '/analytics', icon: BarChart3, label: 'Глобальная аналитика' },
  { to: '/audit', icon: ScrollText, label: 'Журнал действий' },
  { to: '/settings', icon: Settings, label: 'Настройки' },
];

interface SidebarProps {
  collapsed?: boolean;
  onCollapsedChange?: (v: boolean) => void;
}

export function Sidebar({ collapsed = false, onCollapsedChange }: SidebarProps) {
  const { user, logout } = useAuth();
  const { toggleTheme } = useTheme();
  const navigate = useNavigate();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN' || user?.role === 'super_admin';

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    setUserMenuOpen(false);
    await logout();
    navigate('/login');
  };

  const roleName =
    user?.role === 'SUPER_ADMIN' || user?.role === 'super_admin'
      ? 'Супер-админ'
      : 'Админ-партнёр';

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 z-40 flex h-dvh flex-col border-r border-[var(--color-rule)] bg-[var(--color-sheet)] transition-all duration-300',
        collapsed ? 'w-[64px]' : 'w-[248px]',
      )}
    >
      {/* Logo */}
      <div
        className={cn(
          'flex h-14 items-center gap-3 border-b border-[var(--color-rule)] px-4',
          collapsed && 'justify-center px-3',
        )}
      >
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
                    : 'text-[var(--color-ink-3)] hover:bg-[var(--color-paper-2)]/60 hover:text-[var(--color-ink-2)]',
                )
              }
            >
              <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          ))}
      </nav>

      {/* Bottom: theme + user + collapse */}
      <div className="border-t border-[var(--color-rule)] p-2 space-y-1">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          aria-label="Переключить тему"
          className={cn(
            'flex w-full items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2 text-[0.8125rem] font-medium text-[var(--color-ink-3)] hover:bg-[var(--color-paper-2)]/60 hover:text-[var(--color-ink-2)] transition-colors',
            collapsed && 'justify-center px-2',
          )}
        >
          <SunMoon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
          {!collapsed && <span className="truncate">Тема</span>}
        </button>

        {/* User profile + dropdown */}
        <div className="relative" ref={userMenuRef}>
          <button
            onClick={() => setUserMenuOpen((v) => !v)}
            aria-label="Меню пользователя"
            aria-expanded={userMenuOpen}
            className={cn(
              'flex w-full items-center gap-2.5 rounded-[var(--radius-sm)] px-2 py-1.5 hover:bg-[var(--color-paper-2)]/60 transition-colors',
              collapsed && 'justify-center px-1',
            )}
          >
            <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-[var(--radius-xs)] border border-[var(--color-rule)] bg-[var(--color-paper-2)] text-[0.6875rem] font-mono font-medium text-[var(--color-ink-2)]">
              {user ? getInitials(`${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || '?') : '??'}
            </div>
            {!collapsed && (
              <>
                <div className="min-w-0 flex-1 text-left">
                  <p className="truncate text-[0.8125rem] font-medium text-[var(--color-ink)] leading-tight">
                    {user ? `${user.firstName} ${user.lastName}` : ''}
                  </p>
                  <p className="font-mono text-[0.625rem] uppercase tracking-[0.06em] text-[var(--color-ink-4)]">
                    {roleName}
                  </p>
                </div>
                <ChevronUp
                  className={cn(
                    'h-3.5 w-3.5 flex-shrink-0 text-[var(--color-ink-3)] transition-transform duration-200',
                    userMenuOpen && 'rotate-180',
                  )}
                />
              </>
            )}
          </button>

          {userMenuOpen && (
            <div
              className={cn(
                'absolute z-50 rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-sheet)] shadow-[var(--shadow-lg)] py-1',
                collapsed
                  ? 'left-full ml-2 bottom-0 w-52'
                  : 'left-0 right-0 bottom-full mb-2',
              )}
            >
              <button
                onClick={() => {
                  setUserMenuOpen(false);
                  navigate('/settings');
                }}
                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-[0.8125rem] text-[var(--color-ink-2)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)] transition-colors"
              >
                <UserIcon className="h-3.5 w-3.5" />
                Настройки профиля
              </button>
              <div className="my-1 h-px bg-[var(--color-rule)]" />
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2.5 px-3.5 py-2 text-[0.8125rem] text-[var(--color-marker)] hover:bg-[var(--color-marker-soft)] transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                Выйти
              </button>
            </div>
          )}
        </div>

        {/* Collapse toggle */}
        <button
          onClick={() => onCollapsedChange?.(!collapsed)}
          aria-label={collapsed ? 'Развернуть меню' : 'Свернуть меню'}
          className={cn(
            'flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-[0.8125rem] text-[var(--color-ink-3)] hover:bg-[var(--color-paper-2)]/60 hover:text-[var(--color-ink-2)] transition-colors',
            collapsed && 'justify-center px-2',
          )}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <>
              <ChevronLeft className="h-4 w-4" />
              <span>Свернуть</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
