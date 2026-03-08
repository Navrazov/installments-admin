import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { organizationsApi, type OrganizationFilters } from '../../api/organizations';
import { PageHeader } from '../../components/shared/page-header';
import { DataTable, type Column } from '../../components/shared/data-table';
import { CustomSelect, type SelectOption } from '../../components/ui/custom-select';
import { Button } from '../../components/ui/button';
import { formatDate, cn, formatNumber } from '../../lib/utils';
import type { Organization, PaginatedResponse, SubscriptionTier } from '../../types';

const TIER_BADGE: Record<string, { label: string; className: string }> = {
  BASIC: { label: 'Basic', className: 'bg-slate-500/10 text-slate-600 dark:text-slate-400' },
  PRO: { label: 'Pro', className: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400' },
  PREMIUM: { label: 'Premium', className: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' },
};

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  ACTIVE: { label: 'Активна', className: 'bg-green-500/10 text-green-600 dark:text-green-400' },
  TRIAL: { label: 'Пробный', className: 'bg-blue-500/10 text-blue-600 dark:text-blue-400' },
  SUSPENDED: { label: 'Приостановлена', className: 'bg-red-500/10 text-red-600 dark:text-red-400' },
  EXPIRED: { label: 'Истекла', className: 'bg-[var(--color-muted-foreground)]/10 text-[var(--color-muted-foreground)]' },
};

const TIER_OPTIONS: SelectOption[] = [
  { value: '', label: 'Все тарифы' },
  { value: 'BASIC', label: 'Basic' },
  { value: 'PRO', label: 'Pro' },
  { value: 'PREMIUM', label: 'Premium' },
];

const STATUS_OPTIONS: SelectOption[] = [
  { value: '', label: 'Все статусы' },
  { value: 'ACTIVE', label: 'Активна' },
  { value: 'TRIAL', label: 'Пробный' },
  { value: 'SUSPENDED', label: 'Приостановлена' },
  { value: 'EXPIRED', label: 'Истекла' },
];

export function OrganizationsPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<SubscriptionTier | ''>('');
  const [statusFilter, setStatusFilter] = useState('');

  const params: OrganizationFilters = {
    page,
    limit: 20,
    search: search || undefined,
    subscriptionTier: tierFilter || undefined,
    status: statusFilter || undefined,
  };

  const { data, isLoading } = useQuery<PaginatedResponse<Organization>>({
    queryKey: ['organizations', params],
    queryFn: () => organizationsApi.getAll(params),
  });

  const columns: Column<Organization>[] = [
    {
      key: 'name',
      header: 'Название',
      render: (org) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--color-primary)]/10">
            <Building2 className="h-4 w-4 text-[var(--color-primary)]" />
          </div>
          <div>
            <p className="font-medium">{org.name}</p>
            <p className="text-xs text-[var(--color-muted-foreground)]">{org.slug}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'owner',
      header: 'Владелец',
      render: (org) =>
        org.owner ? `${org.owner.firstName} ${org.owner.lastName}` : '—',
    },
    {
      key: 'subscriptionTier',
      header: 'Тариф',
      render: (org) => {
        const badge = TIER_BADGE[org.subscriptionTier];
        return (
          <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium', badge?.className)}>
            {badge?.label || org.subscriptionTier}
          </span>
        );
      },
    },
    {
      key: 'subscriptionStatus',
      header: 'Статус подписки',
      render: (org) => {
        const badge = STATUS_BADGE[org.subscriptionStatus];
        return (
          <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium', badge?.className)}>
            {badge?.label || org.subscriptionStatus}
          </span>
        );
      },
    },
    {
      key: 'clients',
      header: 'Клиентов',
      render: (org) => formatNumber(org._count?.clients || 0),
    },
    {
      key: 'deals',
      header: 'Сделок',
      render: (org) => formatNumber(org._count?.deals || 0),
    },
    {
      key: 'createdAt',
      header: 'Дата создания',
      render: (org) => formatDate(org.createdAt),
    },
  ];

  return (
    <div className="space-y-6 animate-in">
      <PageHeader
        title="Организации"
        description="Все организации на платформе"
      />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <CustomSelect
          options={TIER_OPTIONS}
          value={TIER_OPTIONS.find(o => o.value === tierFilter) || null}
          onChange={(opt) => {
            setTierFilter((opt?.value || '') as SubscriptionTier | '');
            setPage(1);
          }}
        />

        <CustomSelect
          options={STATUS_OPTIONS}
          value={STATUS_OPTIONS.find(o => o.value === statusFilter) || null}
          onChange={(opt) => {
            setStatusFilter(opt?.value || '');
            setPage(1);
          }}
        />

        {(tierFilter || statusFilter) && (
          <Button
            variant="link"
            onClick={() => {
              setTierFilter('');
              setStatusFilter('');
              setPage(1);
            }}
          >
            Сбросить фильтры
          </Button>
        )}
      </div>

      <DataTable
        columns={columns}
        data={(data?.data || []) as (Organization & Record<string, unknown>)[]}
        total={data?.total || 0}
        page={page}
        limit={20}
        onPageChange={setPage}
        onSearch={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Поиск по названию..."
        onRowClick={(org) => navigate(`/organizations/${org.id}`)}
        isLoading={isLoading}
        emptyMessage="Нет организаций"
      />
    </div>
  );
}
