import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Building2,
  Users,
  GitBranch,
  Crown,
  PauseCircle,
  PlayCircle,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';
import { extractApiError } from '@/shared/lib/api-error';
import { organizationsApi } from '@/shared/api/organizations';
import { ConfirmDialog } from '@/shared/ui/confirm-dialog';
import { Button } from '@/shared/ui/button';
import { SkeletonStats, SkeletonCard } from '@/shared/ui/skeleton';
import { formatDate, formatNumber, cn } from '@/shared/lib/utils';
import type { Organization, Branch, User, SubscriptionTier } from '@/shared/types';

const TIER_BADGE: Record<string, { label: string; className: string }> = {
  BASIC: { label: 'Basic', className: 'bg-slate-500/10 text-slate-600 dark:text-slate-400' },
  PRO: { label: 'Pro', className: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' },
  PREMIUM: { label: 'Premium', className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' },
};

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  ACTIVE: { label: 'Активна', className: 'bg-green-500/10 text-green-600' },
  SUSPENDED: { label: 'Приостановлена', className: 'bg-red-500/10 text-red-600' },
  TRIAL: { label: 'Пробный период', className: 'bg-blue-500/10 text-blue-600' },
  EXPIRED: { label: 'Истекла', className: 'bg-[var(--color-muted-foreground)]/10 text-[var(--color-muted-foreground)]' },
};

export function OrganizationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [confirmAction, setConfirmAction] = useState<'suspend' | 'activate' | null>(null);
  const [tierChangeTarget, setTierChangeTarget] = useState<SubscriptionTier | null>(null);

  const { data: org, isLoading } = useQuery<Organization>({
    queryKey: ['organization', id],
    queryFn: () => organizationsApi.getById(id!),
    enabled: !!id,
  });

  const { data: branches } = useQuery<Branch[]>({
    queryKey: ['organization-branches', id],
    queryFn: () => organizationsApi.getBranches(id!),
    enabled: !!id,
  });

  const { data: usersData } = useQuery<{ data: User[] }>({
    queryKey: ['organization-users', id],
    queryFn: () => organizationsApi.getUsers(id!),
    enabled: !!id,
  });

  const suspendMutation = useMutation({
    mutationFn: () => organizationsApi.suspend(id!),
    onSuccess: () => {
      toast.success('Организация приостановлена');
      queryClient.invalidateQueries({ queryKey: ['organization', id] });
      setConfirmAction(null);
    },
    onError: (error: unknown) => toast.error(extractApiError(error)),
  });

  const activateMutation = useMutation({
    mutationFn: () => organizationsApi.activate(id!),
    onSuccess: () => {
      toast.success('Организация активирована');
      queryClient.invalidateQueries({ queryKey: ['organization', id] });
      setConfirmAction(null);
    },
    onError: (error: unknown) => toast.error(extractApiError(error)),
  });

  const changeTierMutation = useMutation({
    mutationFn: (tier: SubscriptionTier) =>
      organizationsApi.updateSubscription(id!, { tier }),
    onSuccess: () => {
      toast.success('Тариф изменён');
      queryClient.invalidateQueries({ queryKey: ['organization', id] });
      setTierChangeTarget(null);
    },
    onError: (error: unknown) => toast.error(extractApiError(error)),
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-in">
        <SkeletonStats count={2} />
        <SkeletonCard />
      </div>
    );
  }

  if (!org) {
    return (
      <div className="text-center py-12">
        <p className="text-[var(--color-muted-foreground)]">Организация не найдена</p>
      </div>
    );
  }

  const users = usersData?.data || [];
  const tierBadge = TIER_BADGE[org.subscriptionTier];
  const statusBadge = STATUS_BADGE[org.subscriptionStatus];

  return (
    <div className="space-y-6 animate-in">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate('/organizations')}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold">{org.name}</h1>
            <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-medium', tierBadge?.className)}>
              {tierBadge?.label}
            </span>
            <span className={cn('rounded-full px-2.5 py-0.5 text-xs font-medium', statusBadge?.className)}>
              {statusBadge?.label}
            </span>
          </div>
          <p className="text-sm text-[var(--color-muted-foreground)] mt-1">Slug: {org.slug}</p>
        </div>
        <div className="flex gap-2">
          {org.status === 'ACTIVE' ? (
            <Button
              variant="ghost"
              onClick={() => setConfirmAction('suspend')}
              className="bg-red-500/10 text-red-600 hover:bg-red-500/20"
            >
              <PauseCircle className="h-4 w-4 mr-2" />
              Приостановить
            </Button>
          ) : (
            <Button
              variant="ghost"
              onClick={() => setConfirmAction('activate')}
              className="bg-green-500/10 text-green-600 hover:bg-green-500/20"
            >
              <PlayCircle className="h-4 w-4 mr-2" />
              Активировать
            </Button>
          )}
        </div>
      </div>

      {/* Info grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Org info */}
        <div className="lg:col-span-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Building2 className="h-5 w-5 text-[var(--color-primary)]" />
            Информация об организации
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <InfoItem label="Название" value={org.name} />
            <InfoItem label="Slug" value={org.slug} />
            <InfoItem
              label="Владелец"
              value={org.owner ? `${org.owner.firstName} ${org.owner.lastName}` : '---'}
            />
            <InfoItem label="Тариф" value={tierBadge?.label || org.subscriptionTier} />
            <InfoItem label="Статус подписки" value={statusBadge?.label || org.subscriptionStatus} />
            <InfoItem label="Дата создания" value={formatDate(org.createdAt)} />
            <InfoItem label="Макс. пользователей" value={String(org.maxUsers)} />
            <InfoItem label="Макс. филиалов" value={String(org.maxBranches)} />
            <InfoItem label="Макс. сделок/мес" value={formatNumber(org.maxDealsPerMonth)} />
            {org.subscriptionEndsAt && (
              <InfoItem label="Подписка до" value={formatDate(org.subscriptionEndsAt)} />
            )}
          </div>
        </div>

        {/* Statistics */}
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
          <h3 className="text-lg font-semibold mb-4">Статистика</h3>
          <div className="space-y-4">
            <StatItem
              label="Пользователей"
              value={formatNumber(org._count?.users || users.length)}
              max={org.maxUsers}
            />
            <StatItem
              label="Филиалов"
              value={formatNumber(org._count?.branches || branches?.length || 0)}
              max={org.maxBranches}
            />
            <StatItem
              label="Клиентов"
              value={formatNumber(org._count?.clients || 0)}
            />
            <StatItem
              label="Сделок"
              value={formatNumber(org._count?.deals || 0)}
            />
          </div>
        </div>
      </div>

      {/* Subscription management */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Crown className="h-5 w-5 text-amber-500" />
          Управление подпиской
        </h3>
        <p className="text-sm text-[var(--color-muted-foreground)] mb-4">
          Текущий тариф: <strong>{tierBadge?.label}</strong>. Выберите новый тариф:
        </p>
        <div className="flex gap-3">
          {(['BASIC', 'PRO', 'PREMIUM'] as SubscriptionTier[]).map((tier) => {
            const badge = TIER_BADGE[tier];
            const isActive = org.subscriptionTier === tier;
            return (
              <Button
                key={tier}
                variant="outline"
                onClick={() => !isActive && setTierChangeTarget(tier)}
                disabled={isActive}
                className={cn(
                  isActive
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/10 text-[var(--color-primary)] cursor-default'
                    : 'hover:border-[var(--color-primary)]/50 hover:bg-[var(--color-muted)]'
                )}
              >
                <Zap className="h-4 w-4 mr-2" />
                {badge.label}
                {isActive && <span className="text-xs opacity-60 ml-1">(текущий)</span>}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Users */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Users className="h-5 w-5 text-[var(--color-primary)]" />
          Пользователи ({users.length})
        </h3>
        {users.length === 0 ? (
          <p className="text-sm text-[var(--color-muted-foreground)]">Нет пользователей</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--color-border)]">
                  <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-[var(--color-muted-foreground)]">ФИО</th>
                  <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-[var(--color-muted-foreground)]">Email</th>
                  <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-[var(--color-muted-foreground)]">Роль</th>
                  <th className="px-4 py-2 text-left text-xs font-semibold uppercase text-[var(--color-muted-foreground)]">Статус</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-[var(--color-border)] last:border-0">
                    <td className="px-4 py-2.5 text-sm font-medium">{u.firstName} {u.lastName}</td>
                    <td className="px-4 py-2.5 text-sm text-[var(--color-muted-foreground)]">{u.email}</td>
                    <td className="px-4 py-2.5 text-sm">{u.role}</td>
                    <td className="px-4 py-2.5">
                      <span className={cn(
                        'inline-flex rounded-full px-2 py-0.5 text-xs font-medium',
                        u.status === 'ACTIVE' ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600'
                      )}>
                        {u.status === 'ACTIVE' ? 'Активен' : 'Неактивен'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Branches */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <GitBranch className="h-5 w-5 text-[var(--color-primary)]" />
          Филиалы ({branches?.length || 0})
        </h3>
        {!branches || branches.length === 0 ? (
          <p className="text-sm text-[var(--color-muted-foreground)]">Нет филиалов</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {branches.map((branch) => (
              <div
                key={branch.id}
                className="rounded-lg border border-[var(--color-border)] p-4 hover:shadow-sm transition-all duration-200"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium text-sm">{branch.name}</p>
                  <span className={cn(
                    'rounded-full px-2 py-0.5 text-xs font-medium',
                    branch.isActive ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600'
                  )}>
                    {branch.isActive ? 'Активен' : 'Неактивен'}
                  </span>
                </div>
                {branch.address && (
                  <p className="text-xs text-[var(--color-muted-foreground)]">{branch.address}</p>
                )}
                {branch.phone && (
                  <p className="text-xs text-[var(--color-muted-foreground)] mt-1">{branch.phone}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Confirm suspend/activate */}
      <ConfirmDialog
        open={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => {
          if (confirmAction === 'suspend') suspendMutation.mutate();
          else activateMutation.mutate();
        }}
        title={confirmAction === 'suspend' ? 'Приостановить организацию' : 'Активировать организацию'}
        description={
          confirmAction === 'suspend'
            ? `Организация "${org.name}" будет приостановлена. Все пользователи потеряют доступ.`
            : `Организация "${org.name}" будет активирована.`
        }
        confirmText={confirmAction === 'suspend' ? 'Приостановить' : 'Активировать'}
        variant={confirmAction === 'suspend' ? 'danger' : 'default'}
        isLoading={suspendMutation.isPending || activateMutation.isPending}
      />

      {/* Confirm tier change */}
      <ConfirmDialog
        open={!!tierChangeTarget}
        onClose={() => setTierChangeTarget(null)}
        onConfirm={() => {
          if (tierChangeTarget) changeTierMutation.mutate(tierChangeTarget);
        }}
        title="Изменить тариф"
        description={`Изменить тариф организации "${org.name}" на ${TIER_BADGE[tierChangeTarget || 'BASIC']?.label}?`}
        confirmText="Изменить тариф"
        variant="warning"
        isLoading={changeTierMutation.isPending}
      />
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-[var(--color-muted-foreground)] mb-0.5">{label}</p>
      <p className="text-sm font-medium">{value}</p>
    </div>
  );
}

function StatItem({ label, value, max }: { label: string; value: string; max?: number }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-[var(--color-muted-foreground)]">{label}</span>
      <span className="text-sm font-semibold">
        {value}
        {max !== undefined && (
          <span className="text-[var(--color-muted-foreground)] font-normal"> / {max}</span>
        )}
      </span>
    </div>
  );
}
