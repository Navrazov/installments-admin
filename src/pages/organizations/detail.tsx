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
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { SkeletonStats, SkeletonCard } from '@/shared/ui/skeleton';
import { formatDate, formatNumber } from '@/shared/lib/utils';
import type { Organization, Branch, User, SubscriptionTier } from '@/shared/types';

type BadgeVariant = 'default' | 'destructive' | 'success' | 'warning' | 'info' | 'solid' | 'secondary' | 'outline';

const TIER_BADGE: Record<string, { label: string; variant: BadgeVariant }> = {
  BASIC:   { label: 'Basic',   variant: 'default' },
  PRO:     { label: 'Pro',     variant: 'info' },
  PREMIUM: { label: 'Premium', variant: 'warning' },
};

const STATUS_BADGE: Record<string, { label: string; variant: BadgeVariant }> = {
  ACTIVE:    { label: 'Активна',        variant: 'success' },
  SUSPENDED: { label: 'Приостановлена', variant: 'destructive' },
  TRIAL:     { label: 'Пробный период', variant: 'info' },
  EXPIRED:   { label: 'Истекла',        variant: 'default' },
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
        <p className="font-mono text-[0.8125rem] text-[var(--color-ink-4)]">Организация не найдена</p>
      </div>
    );
  }

  const users = usersData?.data || [];
  const tierBadge = TIER_BADGE[org.subscriptionTier];
  const statusBadge = STATUS_BADGE[org.subscriptionStatus];

  return (
    <div className="space-y-6 animate-in">
      {/* Header */}
      <div className="flex items-start gap-4 pb-5 border-b border-[var(--color-rule)]">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate('/organizations')}
          className="mt-1"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h1
              className="text-[1.75rem] font-medium tracking-[-0.015em] text-[var(--color-ink)]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {org.name}
            </h1>
            <Badge variant={tierBadge?.variant || 'default'}>{tierBadge?.label}</Badge>
            <Badge variant={statusBadge?.variant || 'default'}>{statusBadge?.label}</Badge>
          </div>
          <p className="font-mono text-[0.75rem] text-[var(--color-ink-4)]">slug: {org.slug}</p>
        </div>
        <div className="flex gap-2 shrink-0">
          {org.status === 'ACTIVE' ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmAction('suspend')}
              className="border-[var(--color-marker)]/40 text-[var(--color-marker)] hover:bg-[var(--color-marker-soft)]"
            >
              <PauseCircle className="h-4 w-4" />
              Приостановить
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmAction('activate')}
              className="border-[var(--color-stamp)]/40 text-[var(--color-stamp)] hover:bg-[var(--color-stamp-soft)]"
            >
              <PlayCircle className="h-4 w-4" />
              Активировать
            </Button>
          )}
        </div>
      </div>

      {/* Info grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Org info */}
        <div className="lg:col-span-2 rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] p-6">
          <div className="section-mark mb-5">
            <Building2 className="h-3.5 w-3.5" strokeWidth={1.5} />
            Информация об организации
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-4">
            <InfoItem label="Название" value={org.name} />
            <InfoItem label="Slug" value={org.slug} mono />
            <InfoItem
              label="Владелец"
              value={org.owner ? `${org.owner.firstName} ${org.owner.lastName}` : '---'}
            />
            <InfoItem label="Тариф" value={tierBadge?.label || org.subscriptionTier} />
            <InfoItem label="Статус подписки" value={statusBadge?.label || org.subscriptionStatus} />
            <InfoItem label="Дата создания" value={formatDate(org.createdAt)} mono />
            <InfoItem label="Макс. пользователей" value={String(org.maxUsers)} mono />
            <InfoItem label="Макс. филиалов" value={String(org.maxBranches)} mono />
            <InfoItem label="Макс. сделок/мес" value={formatNumber(org.maxDealsPerMonth)} mono />
            {org.subscriptionEndsAt && (
              <InfoItem label="Подписка до" value={formatDate(org.subscriptionEndsAt)} mono />
            )}
          </div>
        </div>

        {/* Statistics */}
        <div className="rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] p-6">
          <div className="section-mark mb-5">Статистика</div>
          <div className="space-y-3">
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
      <div className="rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] p-6">
        <div className="section-mark mb-5">
          <Crown className="h-3.5 w-3.5 text-[var(--color-ochre)]" strokeWidth={1.5} />
          Управление подпиской
        </div>
        <p className="text-[0.875rem] text-[var(--color-ink-3)] mb-4">
          Текущий тариф: <span className="font-medium text-[var(--color-ink)]">{tierBadge?.label}</span>. Выберите новый тариф:
        </p>
        <div className="flex flex-wrap gap-2">
          {(['BASIC', 'PRO', 'PREMIUM'] as SubscriptionTier[]).map((tier) => {
            const badge = TIER_BADGE[tier];
            const isActive = org.subscriptionTier === tier;
            return (
              <Button
                key={tier}
                variant={isActive ? 'secondary' : 'outline'}
                size="sm"
                onClick={() => !isActive && setTierChangeTarget(tier)}
                disabled={isActive}
                className={isActive ? 'border border-[var(--color-rule-strong)] cursor-default' : ''}
              >
                <Zap className="h-3.5 w-3.5" strokeWidth={1.5} />
                {badge.label}
                {isActive && <span className="text-[0.7rem] text-[var(--color-ink-4)]">(текущий)</span>}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Users */}
      <div className="rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--color-rule)]">
          <div className="section-mark">
            <Users className="h-3.5 w-3.5" strokeWidth={1.5} />
            Пользователи ({users.length})
          </div>
        </div>
        {users.length === 0 ? (
          <p className="px-6 py-8 font-mono text-[0.8125rem] text-[var(--color-ink-4)]">
            Нет пользователей
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full divide-y divide-[var(--color-rule)]">
              <thead>
                <tr className="bg-[var(--color-paper-2)]/60">
                  {['ФИО', 'Email', 'Роль', 'Статус'].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-2.5 text-left font-mono text-[0.625rem] font-medium uppercase tracking-[0.10em] text-[var(--color-ink-3)]"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-rule)]">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-[var(--color-highlight)]/40 transition-colors">
                    <td className="px-4 py-3 text-[0.875rem] font-medium text-[var(--color-ink)]">
                      {u.firstName} {u.lastName}
                    </td>
                    <td className="px-4 py-3 font-mono text-[0.8125rem] text-[var(--color-ink-3)]">
                      {u.email}
                    </td>
                    <td className="px-4 py-3 font-mono text-[0.8125rem] text-[var(--color-ink-3)]">
                      {u.role}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={u.status === 'ACTIVE' ? 'success' : 'destructive'}>
                        {u.status === 'ACTIVE' ? 'Активен' : 'Неактивен'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Branches */}
      <div className="rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] p-6">
        <div className="section-mark mb-5">
          <GitBranch className="h-3.5 w-3.5" strokeWidth={1.5} />
          Филиалы ({branches?.length || 0})
        </div>
        {!branches || branches.length === 0 ? (
          <p className="font-mono text-[0.8125rem] text-[var(--color-ink-4)]">Нет филиалов</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {branches.map((branch) => (
              <div
                key={branch.id}
                className="rounded-[var(--radius-sm)] border border-[var(--color-rule)] p-4 hover:bg-[var(--color-paper-2)]/60 transition-colors"
              >
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[0.875rem] font-medium text-[var(--color-ink)]">{branch.name}</p>
                  <Badge variant={branch.isActive ? 'success' : 'destructive'}>
                    {branch.isActive ? 'Активен' : 'Неактивен'}
                  </Badge>
                </div>
                {branch.address && (
                  <p className="font-mono text-[0.75rem] text-[var(--color-ink-4)]">{branch.address}</p>
                )}
                {branch.phone && (
                  <p className="font-mono text-[0.75rem] text-[var(--color-ink-4)] mt-0.5">{branch.phone}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Confirm dialogs */}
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

function InfoItem({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <p className="font-mono text-[0.625rem] font-medium uppercase tracking-[0.08em] text-[var(--color-ink-4)] mb-0.5">
        {label}
      </p>
      <p className={mono
        ? 'font-mono text-[0.8125rem] text-[var(--color-ink-2)]'
        : 'text-[0.875rem] font-medium text-[var(--color-ink)]'
      }>
        {value}
      </p>
    </div>
  );
}

function StatItem({ label, value, max }: { label: string; value: string; max?: number }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-[var(--color-rule)] last:border-0">
      <span className="text-[0.875rem] text-[var(--color-ink-3)]">{label}</span>
      <span className="money text-[0.875rem] text-[var(--color-ink)]">
        {value}
        {max !== undefined && (
          <span className="text-[var(--color-ink-4)] font-sans font-normal"> / {max}</span>
        )}
      </span>
    </div>
  );
}
