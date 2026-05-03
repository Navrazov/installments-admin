import { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { Sidebar } from '@/widgets/layout/sidebar';
import { useAuth } from '@/app/providers/auth-provider';
import { cn } from '@/shared/lib/utils';

export function MainLayout() {
  const { isAuthenticated, isLoading } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[var(--color-paper)]">
        <div className="flex flex-col items-center gap-3">
          <div
            className="h-8 w-8 rounded-full border-2 border-[var(--color-rule)] border-t-[var(--color-ink)] animate-spin"
          />
          <p className="font-mono text-[0.75rem] uppercase tracking-[0.08em] text-[var(--color-ink-3)]">
            Загрузка…
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-[var(--color-paper)]">
      <Sidebar collapsed={sidebarCollapsed} onCollapsedChange={setSidebarCollapsed} />
      <div className={cn('transition-all duration-300', sidebarCollapsed ? 'pl-[64px]' : 'pl-[248px]')}>
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
