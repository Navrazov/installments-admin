import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ScrollText } from 'lucide-react';
import { auditApi, type AuditFilters } from '../../api/audit';
import { PageHeader } from '../../components/shared/page-header';
import { DataTable, type Column } from '../../components/shared/data-table';
import { CustomSelect, type SelectOption } from '../../components/ui/custom-select';
import { CustomDatePicker } from '../../components/ui/custom-datepicker';
import { Button } from '../../components/ui/button';
import { Label } from '../../components/ui/label';
import { formatDateTime, cn } from '../../lib/utils';
import type { AuditLog, PaginatedResponse, AuditEntityType } from '../../types';

const ACTION_LABELS: Record<string, string> = {
  LOGIN: 'Вход',
  LOGOUT: 'Выход',
  CREATE: 'Создание',
  UPDATE: 'Обновление',
  DELETE: 'Удаление',
  SUSPEND: 'Приостановка',
  ACTIVATE: 'Активация',
  INVITE: 'Приглашение',
  SUBSCRIPTION_CHANGE: 'Смена тарифа',
};

const ACTION_COLORS: Record<string, string> = {
  LOGIN: 'bg-blue-500/10 text-blue-600',
  LOGOUT: 'bg-slate-500/10 text-slate-600',
  CREATE: 'bg-green-500/10 text-green-600',
  UPDATE: 'bg-indigo-500/10 text-indigo-600',
  DELETE: 'bg-red-500/10 text-red-600',
  SUSPEND: 'bg-red-500/10 text-red-600',
  ACTIVATE: 'bg-green-500/10 text-green-600',
  INVITE: 'bg-purple-500/10 text-purple-600',
  SUBSCRIPTION_CHANGE: 'bg-amber-500/10 text-amber-600',
};

const ENTITY_LABELS: Record<string, string> = {
  USER: 'Пользователь',
  ORGANIZATION: 'Организация',
  BRANCH: 'Филиал',
  CLIENT: 'Клиент',
  DEAL: 'Сделка',
  PAYMENT: 'Платёж',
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
        <span className="text-xs whitespace-nowrap">{formatDateTime(log.createdAt)}</span>
      ),
    },
    {
      key: 'user',
      header: 'Пользователь',
      render: (log) => (
        <div>
          <p className="text-sm font-medium">
            {log.user ? `${log.user.firstName} ${log.user.lastName}` : 'Система'}
          </p>
          {log.user && (
            <p className="text-xs text-[var(--color-muted-foreground)]">{log.user.email}</p>
          )}
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Действие',
      render: (log) => (
        <span
          className={cn(
            'inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium',
            ACTION_COLORS[log.action] || 'bg-[var(--color-muted)] text-[var(--color-muted-foreground)]'
          )}
        >
          {ACTION_LABELS[log.action] || log.action}
        </span>
      ),
    },
    {
      key: 'entityType',
      header: 'Сущность',
      render: (log) => (
        <span className="text-sm">{ENTITY_LABELS[log.entityType] || log.entityType}</span>
      ),
    },
    {
      key: 'organization',
      header: 'Организация',
      render: (log) => (
        <span className="text-sm">
          {log.organization?.name || '---'}
        </span>
      ),
    },
    {
      key: 'ipAddress',
      header: 'IP',
      render: (log) => (
        <span className="text-xs text-[var(--color-muted-foreground)] font-mono">
          {log.ipAddress || '---'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-in">
      <PageHeader
        title="Журнал действий"
        description="Глобальный аудит действий на платформе"
        action={
          <div className="flex items-center gap-2 text-sm text-[var(--color-muted-foreground)]">
            <ScrollText className="h-4 w-4" />
            Только для чтения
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
          <Label className="text-[var(--color-muted-foreground)]">С:</Label>
          <CustomDatePicker
            value={dateFrom}
            onChange={(val) => {
              setDateFrom(val);
              setPage(1);
            }}
          />
        </div>

        <div className="flex items-center gap-2">
          <Label className="text-[var(--color-muted-foreground)]">По:</Label>
          <CustomDatePicker
            value={dateTo}
            onChange={(val) => {
              setDateTo(val);
              setPage(1);
            }}
          />
        </div>

        {(entityType || dateFrom || dateTo) && (
          <Button
            variant="link"
            onClick={() => {
              setEntityType('');
              setDateFrom('');
              setDateTo('');
              setPage(1);
            }}
          >
            Сбросить фильтры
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
        onSearch={(v) => {
          setSearch(v);
          setPage(1);
        }}
        searchPlaceholder="Поиск по пользователю..."
        isLoading={isLoading}
        emptyMessage="Нет записей в журнале"
      />
    </div>
  );
}
