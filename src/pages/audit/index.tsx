import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ScrollText } from 'lucide-react';
import { auditApi, type AuditFilters } from '@/shared/api/audit';
import { PageHeader } from '@/shared/ui/page-header';
import { DataTable, type Column } from '@/shared/ui/data-table';
import { Badge } from '@/shared/ui/badge';
import { CustomSelect, type SelectOption } from '@/shared/ui/custom-select';
import { CustomDatePicker } from '@/shared/ui/custom-datepicker';
import { Button } from '@/shared/ui/button';
import { Label } from '@/shared/ui/label';
import { formatDateTime } from '@/shared/lib/utils';
import type { AuditLog, PaginatedResponse, AuditEntityType } from '@/shared/types';

const ACTION_LABELS: Record<string, string> = {
  LOGIN:               'Вход',
  LOGOUT:              'Выход',
  CREATE:              'Создание',
  UPDATE:              'Обновление',
  DELETE:              'Удаление',
  SUSPEND:             'Приостановка',
  ACTIVATE:            'Активация',
  INVITE:              'Приглашение',
  SUBSCRIPTION_CHANGE: 'Смена тарифа',
};

type BadgeVariant = 'default' | 'destructive' | 'success' | 'warning' | 'info' | 'solid' | 'secondary' | 'outline';

const ACTION_BADGE: Record<string, BadgeVariant> = {
  LOGIN:               'info',
  LOGOUT:              'default',
  CREATE:              'success',
  UPDATE:              'secondary',
  DELETE:              'destructive',
  SUSPEND:             'destructive',
  ACTIVATE:            'success',
  INVITE:              'info',
  SUBSCRIPTION_CHANGE: 'warning',
};

const ENTITY_LABELS: Record<string, string> = {
  USER:         'Пользователь',
  ORGANIZATION: 'Организация',
  BRANCH:       'Филиал',
  CLIENT:       'Клиент',
  DEAL:         'Сделка',
  PAYMENT:      'Платёж',
  SUBSCRIPTION: 'Подписка',
};

const ENTITY_TYPE_OPTIONS: SelectOption[] = [
  { value: '', label: 'Все сущности' },
  { value: 'USER', label: 'Пользователь' },
  { value: 'ORGANIZATION', label: 'Организация' },
  { value: 'BRANCH', label: 'Филиал' },
  { value: 'CLIENT', label: 'Клиент' },
  { value: 'DEAL', label: 'Сделка' },
  { value: 'PAYMENT', label: 'Платёж' },
  { value: 'SUBSCRIPTION', label: 'Подписка' },
];

export function AuditPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [entityType, setEntityType] = useState<AuditEntityType | ''>('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const params: AuditFilters = {
    page,
    limit: 25,
    search: search || undefined,
    entityType: entityType || undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
  };

  const { data, isLoading } = useQuery<PaginatedResponse<AuditLog>>({
    queryKey: ['audit-logs', params],
    queryFn: () => auditApi.getAll(params),
  });

  const columns: Column<AuditLog>[] = [
    {
      key: 'createdAt',
      header: 'Дата',
      render: (log) => (
        <span className="font-mono text-[0.8125rem] tabular text-[var(--color-ink-3)] whitespace-nowrap">
          {formatDateTime(log.createdAt)}
        </span>
      ),
    },
    {
      key: 'user',
      header: 'Пользователь',
      render: (log) => (
        <div>
          <p className="text-[0.875rem] font-medium text-[var(--color-ink)]">
            {log.user ? `${log.user.firstName} ${log.user.lastName}` : 'Система'}
          </p>
          {log.user && (
            <p className="font-mono text-[0.75rem] text-[var(--color-ink-4)]">{log.user.email}</p>
          )}
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Действие',
      render: (log) => (
        <Badge variant={ACTION_BADGE[log.action] || 'default'}>
          {ACTION_LABELS[log.action] || log.action}
        </Badge>
      ),
    },
    {
      key: 'entityType',
      header: 'Сущность',
      render: (log) => (
        <span className="font-mono text-[0.8125rem] text-[var(--color-ink-2)]">
          {ENTITY_LABELS[log.entityType] || log.entityType}
        </span>
      ),
    },
    {
      key: 'organization',
      header: 'Организация',
      render: (log) => (
        <span className="text-[0.875rem] text-[var(--color-ink-2)]">
          {log.organization?.name || <span className="text-[var(--color-ink-4)]">—</span>}
        </span>
      ),
    },
    {
      key: 'ipAddress',
      header: 'IP',
      render: (log) => (
        <span className="font-mono text-[0.75rem] text-[var(--color-ink-4)]">
          {log.ipAddress || '—'}
        </span>
      ),
    },
  ];

  const hasFilters = !!(entityType || dateFrom || dateTo);

  return (
    <div className="space-y-6 animate-in">
      <PageHeader
        eyebrow="Безопасность"
        title="Журнал действий"
        description="Глобальный аудит действий на платформе"
        action={
          <div className="flex items-center gap-2 font-mono text-[0.75rem] uppercase tracking-[0.06em] text-[var(--color-ink-4)]">
            <ScrollText className="h-3.5 w-3.5" strokeWidth={1.5} />
            Только чтение
          </div>
        }
      />

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <CustomSelect
          options={ENTITY_TYPE_OPTIONS}
          value={ENTITY_TYPE_OPTIONS.find(o => o.value === entityType) || null}
          onChange={(opt) => {
            setEntityType((opt?.value || '') as AuditEntityType | '');
            setPage(1);
          }}
        />

        <div className="flex items-center gap-2">
          <Label className="font-mono text-[0.6875rem] uppercase tracking-[0.06em] text-[var(--color-ink-3)]">
            С:
          </Label>
          <CustomDatePicker
            value={dateFrom}
            onChange={(val) => { setDateFrom(val); setPage(1); }}
          />
        </div>

        <div className="flex items-center gap-2">
          <Label className="font-mono text-[0.6875rem] uppercase tracking-[0.06em] text-[var(--color-ink-3)]">
            По:
          </Label>
          <CustomDatePicker
            value={dateTo}
            onChange={(val) => { setDateTo(val); setPage(1); }}
          />
        </div>

        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setEntityType('');
              setDateFrom('');
              setDateTo('');
              setPage(1);
            }}
          >
            Сбросить
          </Button>
        )}
      </div>

      <DataTable
        columns={columns}
        data={(data?.data || []) as (AuditLog & Record<string, unknown>)[]}
        total={data?.total || 0}
        page={page}
        limit={25}
        onPageChange={setPage}
        onSearch={(v) => { setSearch(v); setPage(1); }}
        searchPlaceholder="Поиск по пользователю…"
        isLoading={isLoading}
        emptyMessage="Нет записей в журнале"
      />
    </div>
  );
}
