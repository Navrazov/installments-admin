import { Check, X, Crown, Zap, Star } from 'lucide-react';
import { PageHeader } from '@/shared/ui/page-header';
import { Badge } from '@/shared/ui/badge';
import { formatCurrency, cn } from '@/shared/lib/utils';
import type { TariffPlan, TariffFeature } from '@/shared/types';

const tariffs: TariffPlan[] = [
  {
    tier: 'BASIC',
    name: 'Basic',
    price: 2990,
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
    price: 6990,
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
    price: 14990,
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
  { name: 'Пользователей',         basic: '5',   pro: '20',  premium: '100' },
  { name: 'Филиалов',              basic: '1',   pro: '5',   premium: '20' },
  { name: 'Сделок в месяц',        basic: '100', pro: '500', premium: '10 000' },
  { name: 'Базовая аналитика',     basic: true,  pro: true,  premium: true },
  { name: 'Расширенная аналитика', basic: false, pro: true,  premium: true },
  { name: 'Полная аналитика',      basic: false, pro: false, premium: true },
  { name: 'Email-поддержка',       basic: true,  pro: true,  premium: true },
  { name: 'Приоритетная поддержка',basic: false, pro: true,  premium: true },
  { name: 'Выделенная поддержка',  basic: false, pro: false, premium: true },
  { name: 'API доступ',            basic: false, pro: true,  premium: true },
  { name: 'Экспорт данных',        basic: false, pro: true,  premium: true },
  { name: 'Кастомные отчёты',      basic: false, pro: false, premium: true },
  { name: 'SLA гарантии',          basic: false, pro: false, premium: true },
  { name: 'Белый лейбл',           basic: false, pro: false, premium: true },
];

type TierKey = 'BASIC' | 'PRO' | 'PREMIUM';

const tierIcons: Record<TierKey, typeof Star> = {
  BASIC:   Star,
  PRO:     Zap,
  PREMIUM: Crown,
};

// Left rule colours per tier
const tierRule: Record<TierKey, string> = {
  BASIC:   'before:bg-[var(--color-ink-3)]',
  PRO:     'before:bg-[var(--color-azure)]',
  PREMIUM: 'before:bg-[var(--color-ochre)]',
};

type BadgeVariant = 'default' | 'destructive' | 'success' | 'warning' | 'info' | 'solid' | 'secondary' | 'outline';

const tierBadgeVariant: Record<TierKey, BadgeVariant> = {
  BASIC:   'default',
  PRO:     'info',
  PREMIUM: 'warning',
};

export function TariffsPage() {
  return (
    <div className="space-y-8 animate-in">
      <PageHeader
        eyebrow="Платформа"
        title="Тарифы"
        description="Тарифные планы (только просмотр)"
      />

      {/* Tariff cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {tariffs.map((tariff) => {
          const Icon = tierIcons[tariff.tier as TierKey];
          const tier = tariff.tier as TierKey;
          return (
            <div
              key={tariff.tier}
              className={cn(
                'relative rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] overflow-hidden',
                'before:content-[""] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-[3px] before:rounded-[0]',
                tierRule[tier]
              )}
            >
              {/* Header */}
              <div className="px-5 pt-5 pb-4 border-b border-[var(--color-rule)]">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="rounded-[var(--radius-sm)] bg-[var(--color-paper-2)] border border-[var(--color-rule)] p-2">
                      <Icon className="h-4 w-4 text-[var(--color-ink-2)]" strokeWidth={1.5} />
                    </div>
                    <h3
                      className="text-[1.125rem] font-medium tracking-[-0.01em] text-[var(--color-ink)]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {tariff.name}
                    </h3>
                  </div>
                  <Badge variant={tierBadgeVariant[tier]}>{tariff.name}</Badge>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="money text-[1.75rem] font-medium text-[var(--color-ink)]" style={{ fontFamily: 'var(--font-display)' }}>
                    {formatCurrency(tariff.price)}
                  </span>
                  <span className="font-mono text-[0.75rem] text-[var(--color-ink-4)]">/ мес</span>
                </div>
              </div>

              {/* Features */}
              <div className="px-5 py-4">
                <ul className="space-y-2.5">
                  {tariff.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-[0.875rem] text-[var(--color-ink-2)]">
                      <Check className="h-4 w-4 mt-0.5 text-[var(--color-stamp)] shrink-0" strokeWidth={2} />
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
      <div className="rounded-[var(--radius)] border border-[var(--color-rule)] bg-[var(--color-sheet)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--color-rule)]">
          <div className="section-mark">Сравнение тарифов</div>
          <p className="text-[0.875rem] text-[var(--color-ink-3)] mt-2">
            Детальное сравнение возможностей каждого тарифного плана
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full divide-y divide-[var(--color-rule)]">
            <thead>
              <tr className="bg-[var(--color-paper-2)]/60">
                <th className="px-5 py-2.5 text-left font-mono text-[0.625rem] font-medium uppercase tracking-[0.10em] text-[var(--color-ink-3)]">
                  Функция
                </th>
                {(['BASIC', 'PRO', 'PREMIUM'] as TierKey[]).map((tier) => {
                  const Icon = tierIcons[tier];
                  return (
                    <th
                      key={tier}
                      className="px-5 py-2.5 text-center font-mono text-[0.625rem] font-medium uppercase tracking-[0.10em] text-[var(--color-ink-3)]"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Icon className="h-3 w-3" strokeWidth={2} />
                        {tier === 'BASIC' ? 'Basic' : tier === 'PRO' ? 'Pro' : 'Premium'}
                      </span>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-rule)]">
              {featureMatrix.map((feature) => (
                <tr
                  key={feature.name}
                  className="hover:bg-[var(--color-highlight)]/40 transition-colors"
                >
                  <td className="px-5 py-3 text-[0.875rem] text-[var(--color-ink-2)]">
                    {feature.name}
                  </td>
                  <td className="px-5 py-3 text-center">
                    <FeatureValue value={feature.basic} />
                  </td>
                  <td className="px-5 py-3 text-center">
                    <FeatureValue value={feature.pro} />
                  </td>
                  <td className="px-5 py-3 text-center">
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
    return (
      <span className="money text-[0.875rem] font-medium text-[var(--color-ink-2)]">{value}</span>
    );
  }
  return value ? (
    <Check className="h-4 w-4 text-[var(--color-stamp)] mx-auto" strokeWidth={2} />
  ) : (
    <X className="h-4 w-4 text-[var(--color-ink-4)] opacity-40 mx-auto" strokeWidth={1.5} />
  );
}
