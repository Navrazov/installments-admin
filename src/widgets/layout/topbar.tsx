import { Moon, Sun, LogOut, User as UserIcon } from 'lucide-react';
import { useAuth } from '@/app/providers/auth-provider';
import { useTheme } from '@/app/providers/theme-provider';
import { getInitials } from '@/shared/lib/utils';
import { useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';

export function Topbar() {
  const { user, logout } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const roleName =
    user?.role === 'SUPER_ADMIN' || user?.role === 'super_admin'
      ? 'Супер-админ'
      : 'Админ-партнёр';

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--color-rule)] bg-[var(--color-sheet)]/90 backdrop-blur-sm px-5">
      <div className="flex items-center gap-3">
        <span className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.1em] text-[var(--color-ink-3)]">
          Панель управления
        </span>
      </div>

      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <button
          onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
          className="rounded-[var(--radius-sm)] p-2 text-[var(--color-ink-3)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink-2)] transition-colors"
          title="Переключить тему"
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>

        {/* User menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-2.5 rounded-[var(--radius-sm)] px-2.5 py-1.5 hover:bg-[var(--color-paper-2)] transition-colors"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-xs)] bg-[var(--color-paper-2)] border border-[var(--color-rule)] text-[var(--color-ink-2)] text-[0.6875rem] font-mono font-medium">
              {user ? getInitials(`${user.firstName} ${user.lastName}`) : '??'}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-[0.8125rem] font-medium text-[var(--color-ink)] leading-tight">
                {user ? `${user.firstName} ${user.lastName}` : ''}
              </p>
              <p className="font-mono text-[0.625rem] uppercase tracking-[0.06em] text-[var(--color-ink-4)]">
                {roleName}
              </p>
            </div>
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-1.5 w-52 rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-sheet)] shadow-[var(--shadow-lg)] py-1 z-50">
              <button
                onClick={() => {
                  setMenuOpen(false);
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
      </div>
    </header>
  );
}
