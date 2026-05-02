import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { organizationsApi, type OrganizationFilters } from '@/shared/api/organizations';
import { PageHeader } from '@/shared/ui/page-header';
import { DataTable, type Column } from '@/shared/ui/data-table';
import { Badge } from '@/shared/ui/badge';
import { CustomSelect, type SelectOption } from '@/shared/ui/custom-select';
import { Button } from '@/shared/ui/button';
import { formatDate, formatNumber } from '@/shared/lib/utils';
import type { Organization, PaginatedResponse, SubscriptionTier } from '@/shared/types';

type BadgeVariant = 'default' | 'destructive' | 'success' | 'warning' | 'info' | 'solid' | 'secondary' | 'outline';

const TIER_BADGE: Record<string, { label: string; variant: BadgeVariant }> = {
  BASIC:   { label: 'Basic',   variant: 'default' },
  PRO:     { label: 'Pro',     variant: 'info' },
  PREMIUM: { label: 'Premium', variant: 'warning' },
};

const STATUS_BADGE: Record<string, { label: string; variant: BadgeVariant }> = {
  ACTIVE:    { label: 'Активна',        variant: 'success' },
  TRIAL:     { label: 'Пробный',        variant: 'info' },
  SUSPENDED: { label: 'Приостановлена', variant: 'destructive' },
  EXPIRED:   { label: 'Истекла',        variant: 'default' },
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
          <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-paper-2)] border border-[var(--color-rule)] shrink-0">
            <Building2 className="h-4 w-4 text-[var(--color-ink-3)]" strokeWidth={1.5} />
          </div>
          <div>
            <p className="text-[0.875rem] font-medium text-[var(--color-ink)]">{org.name}</p>
            <p className="font-mono text-[0.75rem] text-[var(--color-ink-4)]">{org.slug}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'owner',
      header: 'Владелец',
      render: (org) =>
        org.owner
          ? <span className="text-[0.875rem] text-[var(--color-ink-2)]">{org.owner.firstName} {org.owner.lastName}</span>
          : <span className="text-[var(--color-ink-4)]">—</span>,
    },
    {
      key: 'subscriptionTier',
      header: 'Тариф',
      render: (org) => {
        const badge = TIER_BADGE[org.subscriptionTier];
        return <Badge variant={badge?.variant || 'default'}>{badge?.label || org.subscriptionTier}</Badge>;
      },
    },
    {
      key: 'subscriptionStatus',
      header: 'Статус',
      render: (org) => {
        const badge = STATUS_BADGE[org.subscriptionStatus];
        return <Badge variant={badge?.variant || 'default'}>{badge?.label || org.subscriptionStatus}</Badge>;
      },
    },
    {
      key: 'clients',
      header: 'Клиентов',
      render: (org) => (
        <span className="money text-[0.875rem] text-[var(--color-ink-2)]">
          {formatNumber(org._count?.clients || 0)}
        </span>
      ),
    },
    {
      key: 'deals',
      header: 'Сделок',
      render: (org) => (
        <span className="money text-[0.875rem] text-[var(--color-ink-2)]">
          {formatNumber(org._count?.deals || 0)}
        </span>
      ),
    },
    {
      key: 'createdAt',
      header: 'Создана',
      render: (org) => (
        <span className="font-mono text-[0.8125rem] tabular text-[var(--color-ink-3)]">
          {formatDate(org.createdAt)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-in">
      <PageHeader
        eyebrow="Платформа"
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
            variant="ghost"
            size="sm"
            onClick={() => {
              setTierFilter('');
              setStatusFilter('');
              setPage(1);
            }}
          >
            Сбросить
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
        searchPlaceholder="Поиск по названию…"
        onRowClick={(org) => navigate(`/organizations/${org.id}`)}
        isLoading={isLoading}
        emptyMessage="Нет организаций"
      />
    </div>
  );
}
