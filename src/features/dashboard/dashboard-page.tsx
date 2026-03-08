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
import { reportsApi } from '../../api/reports';
import { PageHeader } from '../../components/shared/page-header';
import { StatCard } from '../../components/shared/stat-card';
import { SkeletonStats } from '../../components/ui/skeleton';
import { formatCurrency, formatDateTime, formatNumber } from '../../lib/utils';
import type { GlobalDashboardStats } from '../../types';

const TIER_COLORS: Record<string, string> = {
  BASIC: '#94a3b8',
  PRO: '#6366f1',
  PREMIUM: '#f59e0b',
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

// Mock data for when API is not available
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
    color: TIER_COLORS[item.tier] || '#6366f1',
  }));

  return (
    <div className="space-y-6 animate-in">
      <PageHeader
        title="Дашборд"
        description="Обзор состояния платформы"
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
          title="Всего пользователей"
          value={formatNumber(data.totalUsers)}
          icon={Users}
        />
        <StatCard
          title="Общий доход"
          value={formatCurrency(data.totalRevenue)}
          icon={Banknote}
          trend={{ value: 12, positive: true }}
        />
        <StatCard
          title="Всего сделок"
          value={formatNumber(data.totalDeals)}
          icon={Handshake}
          trend={{ value: 8, positive: true }}
        />
      </div>

      {/* Status cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="flex items-center gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-5 hover:shadow-md transition-all duration-200">
          <div className="rounded-full bg-green-500/10 p-3">
            <CheckCircle2 className="h-6 w-6 text-green-500" />
          </div>
          <div>
            <p className="text-2xl font-bold">{data.activeOrganizations}</p>
            <p className="text-sm text-[var(--color-muted-foreground)]">Активных организаций</p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-5 hover:shadow-md transition-all duration-200">
          <div className="rounded-full bg-red-500/10 p-3">
            <PauseCircle className="h-6 w-6 text-red-500" />
          </div>
          <div>
            <p className="text-2xl font-bold">{data.suspendedOrganizations}</p>
            <p className="text-sm text-[var(--color-muted-foreground)]">Приостановленных</p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-5 hover:shadow-md transition-all duration-200">
          <div className="rounded-full bg-[var(--color-primary)]/10 p-3">
            <TrendingUp className="h-6 w-6 text-[var(--color-primary)]" />
          </div>
          <div>
            <p className="text-2xl font-bold">{data.totalClients}</p>
            <p className="text-sm text-[var(--color-muted-foreground)]">Клиентов на платформе</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Growth chart */}
        <div className="lg:col-span-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
          <h3 className="text-lg font-semibold mb-4">Рост платформы</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.monthlyGrowth}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="month" stroke="var(--color-muted-foreground)" fontSize={12} />
              <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--color-card)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="orgs" name="Организации" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="users" name="Пользователи" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Tier distribution */}
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
          <h3 className="text-lg font-semibold mb-4">Распределение по тарифам</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={4}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Legend
                formatter={(value) => (
                  <span style={{ color: 'var(--color-foreground)', fontSize: '12px' }}>{value}</span>
                )}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--color-card)',
                  border: '1px solid var(--color-border)',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top organizations */}
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
          <h3 className="text-lg font-semibold mb-4">Топ организаций</h3>
          <div className="space-y-3">
            {data.topOrganizations.map((org, idx) => (
              <div
                key={org.id}
                className="flex items-center justify-between rounded-lg p-3 hover:bg-[var(--color-muted)] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-primary)]/10 text-xs font-bold text-[var(--color-primary)]">
                    {idx + 1}
                  </span>
                  <div>
                    <p className="text-sm font-medium">{org.name}</p>
                    <p className="text-xs text-[var(--color-muted-foreground)]">
                      {org.deals} сделок
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-[var(--color-primary)]">
                  {formatCurrency(org.revenue)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent activity */}
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
          <h3 className="text-lg font-semibold mb-4">Последние действия</h3>
          {data.recentActivity.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-[var(--color-muted-foreground)]">
              <AlertCircle className="h-8 w-8 mb-2 opacity-50" />
              <p className="text-sm">Нет недавних действий</p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.recentActivity.slice(0, 8).map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3 rounded-lg p-3 hover:bg-[var(--color-muted)] transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {log.user
                        ? `${log.user.firstName} ${log.user.lastName}`
                        : 'Система'}
                    </p>
                    <p className="text-xs text-[var(--color-muted-foreground)]">
                      {ACTION_LABELS[log.action] || log.action} — {log.entityType}
                    </p>
                  </div>
                  <span className="text-xs text-[var(--color-muted-foreground)] whitespace-nowrap">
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
