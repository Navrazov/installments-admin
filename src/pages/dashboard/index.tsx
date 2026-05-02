import { useQuery } from '@tanstack/react-query';
import {
  Building2,
  Users,
  Banknote,
  Handshake,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  PauseCircle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { reportsApi } from '@/shared/api/reports';
import { PageHeader } from '@/shared/ui/page-header';
import { StatCard } from '@/shared/ui/stat-card';
import { SkeletonStats } from '@/shared/ui/skeleton';
import { formatCurrency, formatDateTime, formatNumber } from '@/shared/lib/utils';
import type { GlobalDashboardStats } from '@/shared/types';

// Ledger palette — no indigo/purple
const TIER_COLORS: Record<string, string> = {
  BASIC: '#807868',   // ink-3
  PRO:   '#2C5C7C',   // azure
  PREMIUM: '#B8852B', // ochre
};

const TIER_LABELS: Record<string, string> = {
  BASIC: 'Basic',
  PRO: 'Pro',
  PREMIUM: 'Premium',
};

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

// Mock data
const mockStats: GlobalDashboardStats = {
  totalOrganizations: 24,
  activeOrganizations: 20,
  suspendedOrganizations: 4,
  totalUsers: 156,
  totalDeals: 1420,
  totalRevenue: 2850000,
  totalClients: 890,
  orgsByTier: [
    { tier: 'BASIC', count: 10 },
    { tier: 'PRO', count: 9 },
    { tier: 'PREMIUM', count: 5 },
  ],
  recentActivity: [],
  monthlyGrowth: [
    { month: 'Окт', orgs: 2, users: 12, revenue: 350000 },
    { month: 'Ноя', orgs: 4, users: 28, revenue: 520000 },
    { month: 'Дек', orgs: 5, users: 35, revenue: 680000 },
    { month: 'Янв', orgs: 3, users: 22, revenue: 450000 },
    { month: 'Фев', orgs: 6, users: 40, revenue: 850000 },
  ],
  topOrganizations: [
    { id: '1', name: 'TechStore KZ', deals: 320, revenue: 850000 },
    { id: '2', name: 'MobileShop', deals: 245, revenue: 620000 },
    { id: '3', name: 'ElectroWorld', deals: 190, revenue: 480000 },
    { id: '4', name: 'SmartBuy', deals: 156, revenue: 390000 },
    { id: '5', name: 'GadgetPro', deals: 120, revenue: 310000 },
  ],
};

const tooltipStyle = {
  backgroundColor: 'var(--color-sheet)',
  border: '1px solid var(--color-rule)',
  borderRadius: 'var(--radius)',
  fontSize: '12px',
  fontFamily: 'var(--font-mono)',
  color: 'var(--color-ink)',
};

export function DashboardPage() {
  const { data: stats, isLoading } = useQuery<GlobalDashboardStats>({
    queryKey: ['global-dashboard'],
    queryFn: reportsApi.globalDashboard,
    placeholderData: mockStats,
  });

  const data = stats || mockStats;

  if (isLoading) {
    return (
      <div className="space-y-6 animate-in">
        <PageHeader title="Дашборд" description="Обзор состояния платформы" />
        <SkeletonStats count={4} />
      </div>
    );
  }

  const pieData = data.orgsByTier.map((item) => ({
    name: TIER_LABELS[item.tier] || item.tier,
    value: item.count,
    color: TIER_COLORS[item.tier] || '#807868',
  }));

  return (
    <div className="space-y-6 animate-in">
      <PageHeader
        eyebrow="Обзор"
        title="Дашборд"
        description="Состояние платформы в реальном времени"
      />

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Всего организаций"
          value={formatNumber(data.totalOrganizations)}
          icon={Building2}
          description={`Активных: ${data.activeOrganizations}`}
        />
        <StatCard
          title="Пользователей"
          value={formatNumber(data.totalUsers)}
          icon={Users}
          variant="info"
        />
        <StatCard
          title="Общий доход"
          value={formatCurrency(data.totalRevenue)}
          icon={Banknote}
          trend={{ value: 12, positive: true }}
          variant="success"
        />
        <StatCard
          title="Всего сделок"
          value={formatNumber(data.totalDeals)}
          icon={Handshake}
          trend={{ value: 8, positive: true }}
          variant="warning"
        />
      </div>

      {/* Status summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="flex items-center gap-4 rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] p-5">
          <div className="rounded-[var(--radius-sm)] bg-[var(--color-stamp-soft)] p-2.5">
            <CheckCircle2 className="h-5 w-5 text-[var(--color-stamp)]" strokeWidth={1.5} />
          </div>
          <div>
            <p
              className="text-[1.5rem] font-medium leading-none text-[var(--color-ink)] mb-1"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {data.activeOrganizations}
            </p>
            <p className="font-mono text-[0.75rem] uppercase tracking-[0.06em] text-[var(--color-ink-3)]">
              Активных организаций
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] p-5">
          <div className="rounded-[var(--radius-sm)] bg-[var(--color-marker-soft)] p-2.5">
            <PauseCircle className="h-5 w-5 text-[var(--color-marker)]" strokeWidth={1.5} />
          </div>
          <div>
            <p
              className="text-[1.5rem] font-medium leading-none text-[var(--color-ink)] mb-1"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {data.suspendedOrganizations}
            </p>
            <p className="font-mono text-[0.75rem] uppercase tracking-[0.06em] text-[var(--color-ink-3)]">
              Приостановленных
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] p-5">
          <div className="rounded-[var(--radius-sm)] bg-[var(--color-azure-soft)] p-2.5">
            <TrendingUp className="h-5 w-5 text-[var(--color-azure)]" strokeWidth={1.5} />
          </div>
          <div>
            <p
              className="text-[1.5rem] font-medium leading-none text-[var(--color-ink)] mb-1"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {data.totalClients}
            </p>
            <p className="font-mono text-[0.75rem] uppercase tracking-[0.06em] text-[var(--color-ink-3)]">
              Клиентов на платформе
            </p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Growth chart */}
        <div className="lg:col-span-2 rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] p-5">
          <div className="section-mark mb-5">Рост платформы</div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.monthlyGrowth} barGap={4}>
              <CartesianGrid strokeDasharray="2 4" stroke="var(--color-rule)" vertical={false} />
              <XAxis
                dataKey="month"
                stroke="var(--color-ink-4)"
                fontSize={11}
                fontFamily="var(--font-mono)"
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="var(--color-ink-4)"
                fontSize={11}
                fontFamily="var(--font-mono)"
                tickLine={false}
                axisLine={false}
                width={28}
              />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--color-highlight)', opacity: 0.3 }} />
              <Bar dataKey="orgs" name="Организации" fill="var(--color-stamp)" radius={[2, 2, 0, 0]} />
              <Bar dataKey="users" name="Пользователи" fill="var(--color-azure)" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Tier distribution */}
        <div className="rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] p-5">
          <div className="section-mark mb-5">По тарифам</div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="45%"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={3}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Legend
                formatter={(value) => (
                  <span style={{ color: 'var(--color-ink-2)', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                    {value}
                  </span>
                )}
              />
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top organizations */}
        <div className="rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] p-5">
          <div className="section-mark mb-4">Топ организаций</div>
          <div className="space-y-1">
            {data.topOrganizations.map((org, idx) => (
              <div
                key={org.id}
                className="flex items-center justify-between rounded-[var(--radius-sm)] px-3 py-2.5 hover:bg-[var(--color-highlight)]/40 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="font-mono text-[0.6875rem] text-[var(--color-ink-4)] w-4 text-right">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="text-[0.875rem] font-medium text-[var(--color-ink)]">{org.name}</p>
                    <p className="font-mono text-[0.75rem] text-[var(--color-ink-3)]">
                      {org.deals} сделок
                    </p>
                  </div>
                </div>
                <span className="money text-[0.875rem] text-[var(--color-ink)]">
                  {formatCurrency(org.revenue)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent activity */}
        <div className="rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] p-5">
          <div className="section-mark mb-4">Последние действия</div>
          {data.recentActivity.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-[var(--color-ink-4)]">
              <AlertCircle className="h-7 w-7 mb-2 opacity-50" strokeWidth={1.5} />
              <p className="font-mono text-[0.75rem] uppercase tracking-[0.06em]">
                Нет недавних действий
              </p>
            </div>
          ) : (
            <div className="space-y-1">
              {data.recentActivity.slice(0, 8).map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 hover:bg-[var(--color-highlight)]/40 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-[0.875rem] font-medium text-[var(--color-ink)] truncate">
                      {log.user
                        ? `${log.user.firstName} ${log.user.lastName}`
                        : 'Система'}
                    </p>
                    <p className="font-mono text-[0.75rem] text-[var(--color-ink-3)]">
                      {ACTION_LABELS[log.action] || log.action} — {log.entityType}
                    </p>
                  </div>
                  <span className="font-mono text-[0.75rem] text-[var(--color-ink-3)] whitespace-nowrap">
                    {formatDateTime(log.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
