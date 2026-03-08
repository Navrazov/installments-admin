import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { UserPlus, X } from 'lucide-react';
import { toast } from 'sonner';
import { usersApi } from '../../api/users';
import { PageHeader } from '../../components/shared/page-header';
import { DataTable, type Column } from '../../components/shared/data-table';
import { ConfirmDialog } from '../../components/shared/confirm-dialog';
import { useAuth } from '../../providers/auth-provider';
import { formatDate, cn } from '../../lib/utils';
import type { User, PaginatedResponse } from '../../types';

export function PartnersPage() {
  const { user: currentUser } = useAuth();
  const isSuperAdmin = currentUser?.role === 'SUPER_ADMIN' || currentUser?.role === 'super_admin';
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'deactivate' | 'activate';
    user: User;
  } | null>(null);

  // Form state
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteFirstName, setInviteFirstName] = useState('');
  const [inviteLastName, setInviteLastName] = useState('');

  const { data, isLoading } = useQuery<PaginatedResponse<User>>({
    queryKey: ['partners', page, search],
    queryFn: () => usersApi.getAll({ page, limit: 20, search, role: 'ADMIN_PARTNER' }),
  });

  const inviteMutation = useMutation({
    mutationFn: usersApi.invite,
    onSuccess: () => {
      toast.success('Приглашение отправлено');
      queryClient.invalidateQueries({ queryKey: ['partners'] });
      setInviteOpen(false);
      setInviteEmail('');
      setInviteFirstName('');
      setInviteLastName('');
    },
    onError: () => toast.error('Ошибка при отправке приглашения'),
  });

  const deactivateMutation = useMutation({
    mutationFn: usersApi.deactivate,
    onSuccess: () => {
      toast.success('Партнёр деактивирован');
      queryClient.invalidateQueries({ queryKey: ['partners'] });
      setConfirmAction(null);
    },
    onError: () => toast.error('Ошибка при деактивации'),
  });

  const activateMutation = useMutation({
    mutationFn: usersApi.activate,
    onSuccess: () => {
      toast.success('Партнёр активирован');
      queryClient.invalidateQueries({ queryKey: ['partners'] });
      setConfirmAction(null);
    },
    onError: () => toast.error('Ошибка при активации'),
  });

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail || !inviteFirstName || !inviteLastName) {
      toast.error('Заполните все поля');
      return;
    }
    inviteMutation.mutate({
      email: inviteEmail,
      firstName: inviteFirstName,
      lastName: inviteLastName,
    });
  };

  const statusBadge = (status: string) => {
    const styles: Record<string, string> = {
      ACTIVE: 'bg-green-500/10 text-green-600 dark:text-green-400',
      INACTIVE: 'bg-red-500/10 text-red-600 dark:text-red-400',
      INVITED: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    };
    const labels: Record<string, string> = {
      ACTIVE: 'Активен',
      INACTIVE: 'Неактивен',
      INVITED: 'Приглашён',
    };
    return (
      <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium', styles[status] || '')}>
        {labels[status] || status}
      </span>
    );
  };

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'ФИО',
      render: (u) => (
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600/10 text-xs font-bold text-indigo-600">
            {u.firstName[0]}{u.lastName[0]}
          </div>
          <span className="font-medium">{u.firstName} {u.lastName}</span>
        </div>
      ),
    },
    { key: 'email', header: 'Email' },
    {
      key: 'organization',
      header: 'Организация',
      render: (u) => u.organization?.name || '—',
    },
    {
      key: 'status',
      header: 'Статус',
      render: (u) => statusBadge(u.status),
    },
    {
      key: 'createdAt',
      header: 'Дата создания',
      render: (u) => formatDate(u.createdAt),
    },
    ...(isSuperAdmin
      ? [
          {
            key: 'actions',
            header: 'Действия',
            render: (u: User) => (
              <div className="flex gap-2">
                {u.status === 'ACTIVE' ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirmAction({ type: 'deactivate', user: u });
                    }}
                    className="text-xs px-3 py-1 rounded-lg bg-red-500/10 text-red-600 hover:bg-red-500/20 transition-colors"
                  >
                    Деактивировать
                  </button>
                ) : (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirmAction({ type: 'activate', user: u });
                    }}
                    className="text-xs px-3 py-1 rounded-lg bg-green-500/10 text-green-600 hover:bg-green-500/20 transition-colors"
                  >
                    Активировать
                  </button>
                )}
              </div>
            ),
          } as Column<User>,
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Партнёры"
        description="Управление админ-партнёрами платформы"
        action={
          isSuperAdmin ? (
            <button
              onClick={() => setInviteOpen(true)}
              className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-500 transition-colors shadow-sm"
            >
              <UserPlus className="h-4 w-4" />
              Пригласить партнёра
            </button>
          ) : undefined
        }
      />

      <DataTable
        columns={columns}
        data={(data?.data || []) as (User & Record<string, unknown>)[]}
        total={data?.total || 0}
        page={page}
        limit={20}
        onPageChange={setPage}
        onSearch={setSearch}
        searchPlaceholder="Поиск по имени или email..."
        isLoading={isLoading}
        emptyMessage="Нет партнёров"
      />

      {/* Invite dialog */}
      {inviteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setInviteOpen(false)} />
          <div className="relative z-10 w-full max-w-md rounded-xl bg-[var(--color-card)] border border-[var(--color-border)] p-6 shadow-xl">
            <button
              onClick={() => setInviteOpen(false)}
              className="absolute top-4 right-4 p-1 rounded-lg hover:bg-[var(--color-muted)]"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-semibold mb-4">Пригласить партнёра</h3>

            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Email</label>
                <input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="partner@example.com"
                  className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Имя</label>
                <input
                  type="text"
                  value={inviteFirstName}
                  onChange={(e) => setInviteFirstName(e.target.value)}
                  placeholder="Иван"
                  className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Фамилия</label>
                <input
                  type="text"
                  value={inviteLastName}
                  onChange={(e) => setInviteLastName(e.target.value)}
                  placeholder="Петров"
                  className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setInviteOpen(false)}
                  className="px-4 py-2 text-sm rounded-lg border border-[var(--color-border)] hover:bg-[var(--color-muted)] transition-colors"
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  disabled={inviteMutation.isPending}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 transition-colors disabled:opacity-50"
                >
                  {inviteMutation.isPending ? 'Отправка...' : 'Отправить приглашение'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm dialog */}
      <ConfirmDialog
        open={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => {
          if (!confirmAction) return;
          if (confirmAction.type === 'deactivate') {
            deactivateMutation.mutate(confirmAction.user.id);
          } else {
            activateMutation.mutate(confirmAction.user.id);
          }
        }}
        title={
          confirmAction?.type === 'deactivate'
            ? 'Деактивировать партнёра'
            : 'Активировать партнёра'
        }
        description={
          confirmAction?.type === 'deactivate'
            ? `Вы уверены, что хотите деактивировать ${confirmAction?.user.firstName} ${confirmAction?.user.lastName}? Партнёр потеряет доступ к панели.`
            : `Активировать доступ для ${confirmAction?.user.firstName} ${confirmAction?.user.lastName}?`
        }
        confirmText={confirmAction?.type === 'deactivate' ? 'Деактивировать' : 'Активировать'}
        variant={confirmAction?.type === 'deactivate' ? 'danger' : 'default'}
        isLoading={deactivateMutation.isPending || activateMutation.isPending}
      />
    </div>
  );
}
