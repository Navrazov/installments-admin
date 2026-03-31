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

  const roleName = (user?.role === 'SUPER_ADMIN' || user?.role === 'super_admin') ? 'Супер-админ' : 'Админ-партнёр';

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-card)]/80 backdrop-blur-lg px-6">
      <div className="flex items-center gap-3">
        <span className="inline-flex items-center rounded-full bg-indigo-600/10 px-3 py-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
          Админ-панель
        </span>
      </div>

      <div className="flex items-center gap-3">
        {/* Theme toggle */}
        <button
          onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
          className="rounded-lg p-2 hover:bg-[var(--color-muted)] transition-colors"
          title="Переключить тему"
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="h-5 w-5 text-[var(--color-muted-foreground)]" />
          ) : (
            <Moon className="h-5 w-5 text-[var(--color-muted-foreground)]" />
          )}
        </button>

        {/* User menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-3 rounded-lg px-3 py-1.5 hover:bg-[var(--color-muted)] transition-colors"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-white text-xs font-bold">
              {user ? getInitials(`${user.firstName} ${user.lastName}`) : '??'}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-medium text-[var(--color-foreground)]">
                {user ? `${user.firstName} ${user.lastName}` : ''}
              </p>
              <p className="text-[11px] text-[var(--color-muted-foreground)]">{roleName}</p>
            </div>
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] shadow-lg py-1">
              <button
                onClick={() => {
                  setMenuOpen(false);
                  navigate('/settings');
                }}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-[var(--color-foreground)] hover:bg-[var(--color-muted)] transition-colors"
              >
                <UserIcon className="h-4 w-4" />
                Настройки профиля
              </button>
              <hr className="my-1 border-[var(--color-border)]" />
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-red-500 hover:bg-red-500/10 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Выйти
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
