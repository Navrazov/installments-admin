import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ScrollText } from 'lucide-react';
import { auditApi, type AuditFilters } from '../../api/audit';
import { PageHeader } from '../../components/shared/page-header';
import { DataTable, type Column } from '../../components/shared/data-table';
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
            ACTION_COLORS[log.action] || 'bg-gray-500/10 text-gray-600'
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
    <div className="space-y-6">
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
        <select
          value={entityType}
          onChange={(e) => {
            setEntityType(e.target.value as AuditEntityType | '');
            setPage(1);
          }}
          className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
        >
          <option value="">Все сущности</option>
          <option value="USER">Пользователь</option>
          <option value="ORGANIZATION">Организация</option>
          <option value="BRANCH">Филиал</option>
          <option value="CLIENT">Клиент</option>
          <option value="DEAL">Сделка</option>
          <option value="PAYMENT">Платёж</option>
          <option value="SUBSCRIPTION">Подписка</option>
        </select>

        <div className="flex items-center gap-2">
          <label className="text-sm text-[var(--color-muted-foreground)]">С:</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm text-[var(--color-muted-foreground)]">По:</label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
        </div>

        {(entityType || dateFrom || dateTo) && (
          <button
            onClick={() => {
              setEntityType('');
              setDateFrom('');
              setDateTo('');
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
