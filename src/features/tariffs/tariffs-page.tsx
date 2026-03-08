import { Check, X, Crown, Zap, Star } from 'lucide-react';
import { PageHeader } from '../../components/shared/page-header';
import { formatCurrency, cn } from '../../lib/utils';
import type { TariffPlan, TariffFeature } from '../../types';

const tariffs: TariffPlan[] = [
  {
    tier: 'BASIC',
    name: 'Basic',
    price: 15000,
    maxUsers: 5,
    maxBranches: 1,
    maxDealsPerMonth: 100,
    features: [
      'До 5 пользователей',
      '1 филиал',
      'До 100 сделок в месяц',
      'Базовая аналитика',
      'Email-поддержка',
    ],
  },
  {
    tier: 'PRO',
    name: 'Pro',
    price: 35000,
    maxUsers: 20,
    maxBranches: 5,
    maxDealsPerMonth: 500,
    features: [
      'До 20 пользователей',
      'До 5 филиалов',
      'До 500 сделок в месяц',
      'Расширенная аналитика',
      'Приоритетная поддержка',
      'API доступ',
      'Экспорт данных',
    ],
  },
  {
    tier: 'PREMIUM',
    name: 'Premium',
    price: 75000,
    maxUsers: 100,
    maxBranches: 20,
    maxDealsPerMonth: 10000,
    features: [
      'До 100 пользователей',
      'До 20 филиалов',
      'До 10 000 сделок в месяц',
      'Полная аналитика',
      'Выделенная поддержка',
      'API доступ',
      'Экспорт данных',
      'Кастомные отчёты',
      'SLA гарантии',
      'Белый лейбл',
    ],
  },
];

const featureMatrix: TariffFeature[] = [
  { name: 'Пользователей', basic: '5', pro: '20', premium: '100' },
  { name: 'Филиалов', basic: '1', pro: '5', premium: '20' },
  { name: 'Сделок в месяц', basic: '100', pro: '500', premium: '10 000' },
  { name: 'Базовая аналитика', basic: true, pro: true, premium: true },
  { name: 'Расширенная аналитика', basic: false, pro: true, premium: true },
  { name: 'Полная аналитика', basic: false, pro: false, premium: true },
  { name: 'Email-поддержка', basic: true, pro: true, premium: true },
  { name: 'Приоритетная поддержка', basic: false, pro: true, premium: true },
  { name: 'Выделенная поддержка', basic: false, pro: false, premium: true },
  { name: 'API доступ', basic: false, pro: true, premium: true },
  { name: 'Экспорт данных', basic: false, pro: true, premium: true },
  { name: 'Кастомные отчёты', basic: false, pro: false, premium: true },
  { name: 'SLA гарантии', basic: false, pro: false, premium: true },
  { name: 'Белый лейбл', basic: false, pro: false, premium: true },
];

const tierIcons = {
  BASIC: Star,
  PRO: Zap,
  PREMIUM: Crown,
};

const tierColors = {
  BASIC: 'from-slate-500 to-slate-600',
  PRO: 'from-indigo-500 to-purple-600',
  PREMIUM: 'from-amber-500 to-orange-600',
};

export function TariffsPage() {
  return (
    <div className="space-y-8 animate-in">
      <PageHeader
        title="Тарифы"
        description="Тарифные планы платформы (только просмотр)"
      />

      {/* Tariff cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {tariffs.map((tariff) => {
          const Icon = tierIcons[tariff.tier];
          const gradient = tierColors[tariff.tier];
          return (
            <div
              key={tariff.tier}
              className="relative rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden hover:shadow-lg transition-all duration-200"
            >
              {/* Header */}
              <div className={cn('bg-gradient-to-r p-6 text-white', gradient)}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="rounded-lg bg-white/20 p-2">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl font-bold">{tariff.name}</h3>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold">{formatCurrency(tariff.price)}</span>
                  <span className="text-sm opacity-80">/ мес</span>
                </div>
              </div>

              {/* Features */}
              <div className="p-6">
                <ul className="space-y-3">
                  {tariff.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm">
                      <Check className="h-4 w-4 mt-0.5 text-[var(--color-success)] shrink-0" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </div>

      {/* Feature matrix */}
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] overflow-hidden">
        <div className="p-6 border-b border-[var(--color-border)]">
          <h3 className="text-lg font-semibold">Сравнение тарифов</h3>
          <p className="text-sm text-[var(--color-muted-foreground)] mt-1">
            Детальное сравнение возможностей каждого тарифного плана
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-[var(--color-border)]">
                <th className="px-6 py-4 text-left text-sm font-semibold">Функция</th>
                <th className="px-6 py-4 text-center text-sm font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <Star className="h-4 w-4 text-slate-500" /> Basic
                  </span>
                </th>
                <th className="px-6 py-4 text-center text-sm font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <Zap className="h-4 w-4 text-[var(--color-primary)]" /> Pro
                  </span>
                </th>
                <th className="px-6 py-4 text-center text-sm font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <Crown className="h-4 w-4 text-amber-500" /> Premium
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {featureMatrix.map((feature) => (
                <tr key={feature.name} className="border-b border-[var(--color-border)] last:border-0 hover:bg-[var(--color-muted)] transition-colors">
                  <td className="px-6 py-3 text-sm">{feature.name}</td>
                  <td className="px-6 py-3 text-center">
                    <FeatureValue value={feature.basic} />
                  </td>
                  <td className="px-6 py-3 text-center">
                    <FeatureValue value={feature.pro} />
                  </td>
                  <td className="px-6 py-3 text-center">
                    <FeatureValue value={feature.premium} />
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

function FeatureValue({ value }: { value: boolean | string }) {
  if (typeof value === 'string') {
    return <span className="text-sm font-medium">{value}</span>;
  }
  return value ? (
    <Check className="h-5 w-5 text-[var(--color-success)] mx-auto" />
  ) : (
    <X className="h-5 w-5 text-[var(--color-muted-foreground)] opacity-30 mx-auto" />
  );
}
