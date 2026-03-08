import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { organizationsApi, type OrganizationFilters } from '../../api/organizations';
import { PageHeader } from '../../components/shared/page-header';
import { DataTable, type Column } from '../../components/shared/data-table';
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
  EXPIRED: { label: 'Истекла', className: 'bg-gray-500/10 text-gray-600 dark:text-gray-400' },
};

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
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600/10">
            <Building2 className="h-4 w-4 text-indigo-600" />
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
    <div className="space-y-6">
      <PageHeader
        title="Организации"
        description="Все организации на платформе"
      />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={tierFilter}
          onChange={(e) => {
            setTierFilter(e.target.value as SubscriptionTier | '');
            setPage(1);
          }}
          className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
        >
          <option value="">Все тарифы</option>
          <option value="BASIC">Basic</option>
          <option value="PRO">Pro</option>
          <option value="PREMIUM">Premium</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
        >
          <option value="">Все статусы</option>
          <option value="ACTIVE">Активна</option>
          <option value="TRIAL">Пробный</option>
          <option value="SUSPENDED">Приостановлена</option>
          <option value="EXPIRED">Истекла</option>
        </select>

        {(tierFilter || statusFilter) && (
          <button
            onClick={() => {
              setTierFilter('');
              setStatusFilter('');
              setPage(1);
            }}
            className="text-sm text-indigo-600 hover:underline"
          >
            Сбросить фильтры
          </button>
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
