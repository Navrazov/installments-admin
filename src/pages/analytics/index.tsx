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
import { reportsApi } from '@/shared/api/reports';
import { PageHeader } from '@/shared/ui/page-header';
import { SkeletonStats } from '@/shared/ui/skeleton';
import { formatCurrency, formatNumber } from '@/shared/lib/utils';
import type { GlobalDashboardStats } from '@/shared/types';

// Ledger palette
const TIER_COLORS: Record<string, string> = {
  BASIC:   '#807868', // ink-3
  PRO:     '#2C5C7C', // azure
  PREMIUM: '#B8852B', // ochre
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
    { month: 'Сен', orgs: 1, users: 8,  revenue: 150000 },
    { month: 'Окт', orgs: 2, users: 12, revenue: 350000 },
    { month: 'Ноя', orgs: 4, users: 28, revenue: 520000 },
    { month: 'Дек', orgs: 5, users: 35, revenue: 680000 },
    { month: 'Янв', orgs: 3, users: 22, revenue: 450000 },
    { month: 'Фев', orgs: 6, users: 40, revenue: 850000 },
  ],
  topOrganizations: [
    { id: '1', name: 'TechStore KZ',  deals: 320, revenue: 850000 },
    { id: '2', name: 'MobileShop',    deals: 245, revenue: 620000 },
    { id: '3', name: 'ElectroWorld',  deals: 190, revenue: 480000 },
    { id: '4', name: 'SmartBuy',      deals: 156, revenue: 390000 },
    { id: '5', name: 'GadgetPro',     deals: 120, revenue: 310000 },
  ],
};

const tooltipStyle = {
  backgroundColor: 'var(--color-sheet)',
  border: '1px solid var(--color-rule)',
  borderRadius: 'var(--radius)',
  fontSize: '11px',
  fontFamily: 'var(--font-mono)',
  color: 'var(--color-ink)',
};

const axisProps = {
  stroke: 'var(--color-ink-4)',
  fontSize: 11,
  fontFamily: 'var(--font-mono)',
  tickLine: false,
  axisLine: false,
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
    color: TIER_COLORS[item.tier] || '#807868',
  }));

  return (
    <div className="space-y-6 animate-in">
      <PageHeader
        eyebrow="Платформа"
        title="Глобальная аналитика"
        description="Сводные показатели по всем организациям"
      />

      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard label="Организаций"  value={formatNumber(data.totalOrganizations)} />
        <SummaryCard label="Пользователей" value={formatNumber(data.totalUsers)} />
        <SummaryCard label="Сделок"       value={formatNumber(data.totalDeals)} />
        <SummaryCard label="Общий доход"  value={formatCurrency(data.totalRevenue)} isMoney />
      </div>

      {/* Revenue over time */}
      <div className="rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] p-5">
        <div className="section-mark mb-5">Доход по месяцам</div>
        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={data.monthlyGrowth}>
            <defs>
              <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="var(--color-stamp)" stopOpacity={0.25} />
                <stop offset="95%" stopColor="var(--color-stamp)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="2 4" stroke="var(--color-rule)" vertical={false} />
            <XAxis dataKey="month" {...axisProps} />
            <YAxis
              {...axisProps}
              width={48}
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              cursor={{ stroke: 'var(--color-rule-strong)', strokeWidth: 1 }}
              formatter={(value: number) => [formatCurrency(value), 'Доход']}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              name="Доход"
              stroke="var(--color-stamp)"
              strokeWidth={1.5}
              fill="url(#revenueGrad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Orgs by tier */}
        <div className="rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] p-5">
          <div className="section-mark mb-5">Организации по тарифам</div>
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
                label={({ name, value }) => `${name}: ${value}`}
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

        {/* User growth */}
        <div className="rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] p-5">
          <div className="section-mark mb-5">Рост пользователей и организаций</div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={data.monthlyGrowth}>
              <CartesianGrid strokeDasharray="2 4" stroke="var(--color-rule)" vertical={false} />
              <XAxis dataKey="month" {...axisProps} />
              <YAxis {...axisProps} width={28} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line
                type="monotone"
                dataKey="users"
                name="Пользователи"
                stroke="var(--color-azure)"
                strokeWidth={1.5}
                dot={{ fill: 'var(--color-azure)', r: 3 }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="orgs"
                name="Организации"
                stroke="var(--color-stamp)"
                strokeWidth={1.5}
                dot={{ fill: 'var(--color-stamp)', r: 3 }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Deals volume */}
      <div className="rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] p-5">
        <div className="section-mark mb-5">Объём сделок по организациям</div>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart
            data={data.topOrganizations}
            layout="vertical"
            margin={{ left: 8 }}
          >
            <CartesianGrid strokeDasharray="2 4" stroke="var(--color-rule)" horizontal={false} />
            <XAxis type="number" {...axisProps} />
            <YAxis
              type="category"
              dataKey="name"
              {...axisProps}
              width={110}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              cursor={{ fill: 'var(--color-highlight)', opacity: 0.3 }}
            />
            <Bar dataKey="deals" name="Сделок" fill="var(--color-azure)" radius={[0, 2, 2, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Top organizations table */}
      <div className="rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--color-rule)]">
          <div className="section-mark">Самые активные организации</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full divide-y divide-[var(--color-rule)]">
            <thead>
              <tr className="bg-[var(--color-paper-2)]/60">
                {['#', 'Организация', 'Сделок', 'Доход'].map((h, i) => (
                  <th
                    key={h}
                    className={`px-5 py-2.5 font-mono text-[0.625rem] font-medium uppercase tracking-[0.10em] text-[var(--color-ink-3)] ${i > 1 ? 'text-right' : 'text-left'}`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-rule)]">
              {data.topOrganizations.map((org, idx) => (
                <tr
                  key={org.id}
                  className="hover:bg-[var(--color-highlight)]/40 transition-colors"
                >
                  <td className="px-5 py-3">
                    <span className="font-mono text-[0.75rem] text-[var(--color-ink-4)]">
                      {idx + 1}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-[0.875rem] font-medium text-[var(--color-ink)]">
                    {org.name}
                  </td>
                  <td className="px-5 py-3 text-right money text-[0.875rem] text-[var(--color-ink-2)]">
                    {formatNumber(org.deals)}
                  </td>
                  <td className="px-5 py-3 text-right money text-[0.875rem] text-[var(--color-ink)]">
                    {formatCurrency(org.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ label, value, isMoney }: { label: string; value: string; isMoney?: boolean }) {
  return (
    <div className="rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] px-5 py-4">
      <p className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.10em] text-[var(--color-ink-3)] mb-3">
        {label}
      </p>
      <p
        className={`text-[1.75rem] font-medium leading-none tracking-[-0.02em] text-[var(--color-ink)] ${isMoney ? 'money' : ''}`}
        style={{ fontFamily: 'var(--font-display)' }}
      >
        {value}
      </p>
    </div>
  );
}
