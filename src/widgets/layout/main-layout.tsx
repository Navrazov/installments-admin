import { Outlet, Navigate } from 'react-router-dom';
import { Sidebar } from '@/widgets/layout/sidebar';
import { Topbar } from '@/widgets/layout/topbar';
import { useAuth } from '@/app/providers/auth-provider';

export function MainLayout() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[var(--color-background)]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
          <p className="text-sm text-[var(--color-muted-foreground)]">Загрузка...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <Sidebar />
      <div className="pl-[260px] transition-all duration-300">
        <Topbar />
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
