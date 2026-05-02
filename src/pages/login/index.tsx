import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Eye, EyeOff, LogIn } from 'lucide-react';
import { useAuth } from '@/app/providers/auth-provider';
import { toast } from 'sonner';
import { extractApiError } from '@/shared/lib/api-error';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Заполните все поля');
      return;
    }

    setIsLoading(true);
    try {
      await login({ email, password });
      toast.success('Добро пожаловать!');
      navigate('/');
    } catch (err: unknown) {
      toast.error(extractApiError(err));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-paper)] px-4">
      <div className="w-full max-w-sm animate-in">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-ink)] text-[var(--color-paper)] mb-5">
            <Shield className="h-6 w-6" />
          </div>
          <h1
            className="text-[1.75rem] font-medium tracking-[-0.015em] text-[var(--color-ink)] mb-1"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Панель управления
          </h1>
          <p className="font-mono text-[0.75rem] uppercase tracking-[0.08em] text-[var(--color-ink-4)]">
            Только для администраторов
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-sheet)] p-6 shadow-[var(--shadow-md)]"
        >
          <div className="space-y-4">
            <div>
              <label className="block font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-[var(--color-ink-3)] mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                className="w-full h-9 rounded-[var(--radius-sm)] border border-[var(--color-rule)] bg-[var(--color-sheet)] px-3 text-[0.875rem] text-[var(--color-ink)] placeholder:text-[var(--color-ink-4)] hover:border-[var(--color-rule-strong)] focus:outline-none focus:border-[var(--color-ink)] transition-colors"
                autoComplete="email"
              />
            </div>

            <div>
              <label className="block font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-[var(--color-ink-3)] mb-1.5">
                Пароль
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Введите пароль"
                  className="w-full h-9 rounded-[var(--radius-sm)] border border-[var(--color-rule)] bg-[var(--color-sheet)] px-3 pr-10 text-[0.875rem] text-[var(--color-ink)] placeholder:text-[var(--color-ink-4)] hover:border-[var(--color-rule-strong)] focus:outline-none focus:border-[var(--color-ink)] transition-colors"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--color-ink-4)] hover:text-[var(--color-ink-2)] transition-colors"
                >
                  {showPassword
                    ? <EyeOff className="h-4 w-4" />
                    : <Eye className="h-4 w-4" />
                  }
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="mt-5 flex w-full items-center justify-center gap-2 h-9 rounded-[var(--radius-sm)] bg-[var(--color-ink)] px-4 text-[0.875rem] font-medium text-[var(--color-paper)] hover:bg-[var(--color-primary-hover)] focus:outline-none disabled:opacity-40 transition-colors"
          >
            {isLoading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--color-paper)]/30 border-t-[var(--color-paper)]" />
                Вход…
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" />
                Войти
              </>
            )}
          </button>
        </form>

        <p className="mt-5 text-center font-mono text-[0.625rem] uppercase tracking-[0.08em] text-[var(--color-ink-4)]">
          Доступ только для администраторов платформы
        </p>
      </div>
    </div>
  );
}
