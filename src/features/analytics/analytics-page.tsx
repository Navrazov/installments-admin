import { useQuery } from '@tanstack/react-query';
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
  LineChart,
  Line,
  AreaChart,
  Area,
} from 'recharts';
import { reportsApi } from '../../api/reports';
import { PageHeader } from '../../components/shared/page-header';
import { SkeletonStats } from '../../components/ui/skeleton';
import { formatCurrency, formatNumber } from '../../lib/utils';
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
    { month: 'Сен', orgs: 1, users: 8, revenue: 150000 },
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
  backgroundColor: 'var(--color-card)',
  border: '1px solid var(--color-border)',
  borderRadius: '8px',
  fontSize: '12px',
};

export function AnalyticsPage() {
  const { data: stats, isLoading } = useQuery<GlobalDashboardStats>({
    queryKey: ['global-analytics'],
    queryFn: reportsApi.globalDashboard,
    placeholderData: mockStats,
  });

  const data = stats || mockStats;

  if (isLoading) {
    return (
      <div className="space-y-6 animate-in">
        <PageHeader title="Глобальная аналитика" description="Аналитика по всей платформе" />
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
        title="Глобальная аналитика"
        description="Аналитика по всей платформе"
      />

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard label="Организаций" value={formatNumber(data.totalOrganizations)} />
        <SummaryCard label="Пользователей" value={formatNumber(data.totalUsers)} />
        <SummaryCard label="Сделок" value={formatNumber(data.totalDeals)} />
        <SummaryCard label="Общий доход" value={formatCurrency(data.totalRevenue)} />
      </div>

      {/* Revenue over time */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
        <h3 className="text-lg font-semibold mb-4">Доход по месяцам</h3>
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={data.monthlyGrowth}>
            <defs>
              <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis dataKey="month" stroke="var(--color-muted-foreground)" fontSize={12} />
            <YAxis
              stroke="var(--color-muted-foreground)"
              fontSize={12}
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`}
            />
            <Tooltip contentStyle={tooltipStyle} formatter={(value: number) => formatCurrency(value)} />
            <Area
              type="monotone"
              dataKey="revenue"
              name="Доход"
              stroke="#6366f1"
              strokeWidth={2}
              fill="url(#revenueGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Orgs by tier */}
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
          <h3 className="text-lg font-semibold mb-4">Организации по тарифам</h3>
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
                label={({ name, value }) => `${name}: ${value}`}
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
              <Tooltip contentStyle={tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* User growth */}
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
          <h3 className="text-lg font-semibold mb-4">Рост пользователей</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data.monthlyGrowth}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="month" stroke="var(--color-muted-foreground)" fontSize={12} />
              <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line
                type="monotone"
                dataKey="users"
                name="Пользователи"
                stroke="#8b5cf6"
                strokeWidth={2}
                dot={{ fill: '#8b5cf6', r: 4 }}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="orgs"
                name="Организации"
                stroke="#6366f1"
                strokeWidth={2}
                dot={{ fill: '#6366f1', r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Deals volume */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
        <h3 className="text-lg font-semibold mb-4">Объём сделок по организациям</h3>
        <ResponsiveContainer width="100%" height={350}>
          <BarChart
            data={data.topOrganizations}
            layout="vertical"
            margin={{ left: 20 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis type="number" stroke="var(--color-muted-foreground)" fontSize={12} />
            <YAxis
              type="category"
              dataKey="name"
              stroke="var(--color-muted-foreground)"
              fontSize={12}
              width={120}
            />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="deals" name="Сделок" fill="#6366f1" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Most active organizations */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-6">
        <h3 className="text-lg font-semibold mb-4">Самые активные организации</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-[var(--color-muted-foreground)]">#</th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-[var(--color-muted-foreground)]">Организация</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-[var(--color-muted-foreground)]">Сделок</th>
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase text-[var(--color-muted-foreground)]">Доход</th>
              </tr>
            </thead>
            <tbody>
              {data.topOrganizations.map((org, idx) => (
                <tr key={org.id} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-muted)] transition-colors">
                  <td className="px-4 py-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--color-primary)]/10 text-xs font-bold text-[var(--color-primary)]">
                      {idx + 1}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm font-medium">{org.name}</td>
                  <td className="px-4 py-3 text-sm text-right">{formatNumber(org.deals)}</td>
                  <td className="px-4 py-3 text-sm text-right font-semibold text-[var(--color-primary)]">{formatCurrency(org.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] p-5 hover:shadow-md transition-all duration-200">
      <p className="text-sm text-[var(--color-muted-foreground)]">{label}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
}
