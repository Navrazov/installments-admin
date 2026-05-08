import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { UserPlus, X } from 'lucide-react';
import { toast } from 'sonner';
import { extractApiError } from '@/shared/lib/api-error';
import { usersApi } from '@/shared/api/users';
import { PageHeader } from '@/shared/ui/page-header';
import { DataTable, type Column } from '@/shared/ui/data-table';
import { Badge } from '@/shared/ui/badge';
import { ConfirmDialog } from '@/shared/ui/confirm-dialog';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Label } from '@/shared/ui/label';
import { useAuth } from '@/app/providers/auth-provider';
import { formatDate } from '@/shared/lib/utils';
import { isSuperAdmin } from '@/shared/lib/roles';
import type { User, PaginatedResponse } from '@/shared/types';

type BadgeVariant = 'default' | 'destructive' | 'success' | 'warning' | 'info' | 'solid' | 'secondary' | 'outline';

const STATUS_BADGE: Record<string, { label: string; variant: BadgeVariant }> = {
  ACTIVE:   { label: 'Активен',   variant: 'success' },
  INACTIVE: { label: 'Неактивен', variant: 'destructive' },
  INVITED:  { label: 'Приглашён', variant: 'warning' },
};

export function PartnersPage() {
  const { user: currentUser } = useAuth();
  const userIsSuperAdmin = isSuperAdmin(currentUser);
  const queryClient = useQueryClient();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'deactivate' | 'activate';
    user: User;
  } | null>(null);

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteFirstName, setInviteFirstName] = useState('');
  const [inviteLastName, setInviteLastName] = useState('');

  const { data, isLoading } = useQuery<PaginatedResponse<User>>({
    queryKey: ['partners', page, search],
    queryFn: () => usersApi.getAll({ page, limit: 20, search, role: 'admin_partner' }),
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
    onError: (error: unknown) => toast.error(extractApiError(error)),
  });

  const deactivateMutation = useMutation({
    mutationFn: usersApi.deactivate,
    onSuccess: () => {
      toast.success('Партнёр деактивирован');
      queryClient.invalidateQueries({ queryKey: ['partners'] });
      setConfirmAction(null);
    },
    onError: (error: unknown) => toast.error(extractApiError(error)),
  });

  const activateMutation = useMutation({
    mutationFn: usersApi.activate,
    onSuccess: () => {
      toast.success('Партнёр активирован');
      queryClient.invalidateQueries({ queryKey: ['partners'] });
      setConfirmAction(null);
    },
    onError: (error: unknown) => toast.error(extractApiError(error)),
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

  const columns: Column<User>[] = [
    {
      key: 'name',
      header: 'ФИО',
      render: (u) => (
        <div className="flex items-center gap-3">
          <div className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-xs)] bg-[var(--color-paper-2)] border border-[var(--color-rule)] font-mono text-[0.6875rem] font-medium text-[var(--color-ink-2)]">
            {(u.firstName?.[0] ?? '?')}{(u.lastName?.[0] ?? '')}
          </div>
          <span className="text-[0.875rem] font-medium text-[var(--color-ink)]">
            {u.firstName || '—'} {u.lastName || ''}
          </span>
        </div>
      ),
    },
    {
      key: 'email',
      header: 'Email',
      render: (u) => (
        <span className="font-mono text-[0.8125rem] text-[var(--color-ink-3)]">{u.email}</span>
      ),
    },
    {
      key: 'organization',
      header: 'Организация',
      render: (u) => (
        <span className="text-[0.875rem] text-[var(--color-ink-2)]">
          {u.organization?.name || <span className="text-[var(--color-ink-4)]">—</span>}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Статус',
      render: (u) => {
        const badge = STATUS_BADGE[u.status];
        return <Badge variant={badge?.variant || 'default'}>{badge?.label || u.status}</Badge>;
      },
    },
    {
      key: 'createdAt',
      header: 'Дата создания',
      render: (u) => (
        <span className="font-mono text-[0.8125rem] tabular text-[var(--color-ink-3)]">
          {formatDate(u.createdAt)}
        </span>
      ),
    },
    ...(userIsSuperAdmin
      ? [
          {
            key: 'actions',
            header: 'Действия',
            render: (u: User) => (
              <div className="flex gap-2">
                {u.status === 'ACTIVE' ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirmAction({ type: 'deactivate', user: u });
                    }}
                    className="border-[var(--color-marker)]/40 text-[var(--color-marker)] hover:bg-[var(--color-marker-soft)]"
                  >
                    Деактивировать
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setConfirmAction({ type: 'activate', user: u });
                    }}
                    className="border-[var(--color-stamp)]/40 text-[var(--color-stamp)] hover:bg-[var(--color-stamp-soft)]"
                  >
                    Активировать
                  </Button>
                )}
              </div>
            ),
          } as Column<User>,
        ]
      : []),
  ];

  return (
    <div className="space-y-6 animate-in">
      <PageHeader
        eyebrow="Управление"
        title="Партнёры"
        description="Управление админ-партнёрами платформы"
        action={
          userIsSuperAdmin ? (
            <Button onClick={() => setInviteOpen(true)}>
              <UserPlus className="h-4 w-4" />
              Пригласить партнёра
            </Button>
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
        searchPlaceholder="Поиск по имени или email…"
        isLoading={isLoading}
        emptyMessage="Нет партнёров"
      />

      {/* Invite dialog */}
      {inviteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="fixed inset-0 bg-[rgb(26_23_20/0.32)] backdrop-blur-[2px]"
            onClick={() => setInviteOpen(false)}
          />
          <div className="relative z-10 w-full max-w-sm rounded-[var(--radius-lg)] border border-[var(--color-rule)] bg-[var(--color-sheet)] p-6 shadow-[var(--shadow-xl)] animate-in">
            <button
              onClick={() => setInviteOpen(false)}
              className="absolute top-4 right-4 rounded-[var(--radius-xs)] p-1.5 text-[var(--color-ink-3)] hover:bg-[var(--color-paper-2)] hover:text-[var(--color-ink)] transition-colors"
            >
              <X className="h-4 w-4" />
            </button>

            <h3
              className="text-[1.125rem] font-medium tracking-[-0.01em] text-[var(--color-ink)] mb-5"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Пригласить партнёра
            </h3>

            <form onSubmit={handleInvite} className="space-y-4">
              <div>
                <Label className="block font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-[var(--color-ink-3)] mb-1.5">
                  Email
                </Label>
                <Input
                  type="email"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="partner@example.com"
                />
              </div>
              <div>
                <Label className="block font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-[var(--color-ink-3)] mb-1.5">
                  Имя
                </Label>
                <Input
                  type="text"
                  value={inviteFirstName}
                  onChange={(e) => setInviteFirstName(e.target.value)}
                  placeholder="Иван"
                />
              </div>
              <div>
                <Label className="block font-mono text-[0.6875rem] uppercase tracking-[0.08em] text-[var(--color-ink-3)] mb-1.5">
                  Фамилия
                </Label>
                <Input
                  type="text"
                  value={inviteLastName}
                  onChange={(e) => setInviteLastName(e.target.value)}
                  placeholder="Петров"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setInviteOpen(false)}
                >
                  Отмена
                </Button>
                <Button
                  type="submit"
                  disabled={inviteMutation.isPending}
                >
                  {inviteMutation.isPending ? 'Отправка…' : 'Отправить приглашение'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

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
        confirmText={
          confirmAction?.type === 'deactivate' ? 'Деактивировать' : 'Активировать'
        }
        variant={confirmAction?.type === 'deactivate' ? 'danger' : 'default'}
        isLoading={deactivateMutation.isPending || activateMutation.isPending}
      />
    </div>
  );
}
