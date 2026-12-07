import type { TFunction } from 'i18next';
import type { PlanView } from '@/hooks/usePlans';

const FEATURE_FLAGS = ['pdv', 'delivery', 'invoice', 'fiscal_monitor'] as const;

/** Builds the feature bullets from the API limits/flags (`null` limit = unlimited). */
export function buildFeatureList(plan: PlanView, t: TFunction, locale: string): string[] {
  const number = new Intl.NumberFormat(locale);
  const limit = (value: number | null, key: 'users' | 'products' | 'sales') =>
    value === null
      ? t(`pricing.limit.${key}Unlimited`)
      : t(`pricing.limit.${key}`, { n: number.format(value) });

  const items = [
    limit(plan.limits.max_users, 'users'),
    limit(plan.limits.max_products, 'products'),
    limit(plan.limits.max_sales, 'sales'),
  ];

  for (const flag of FEATURE_FLAGS) {
    if (plan.features[flag]) items.push(t(`pricing.feat.${flag}`));
  }

  return items;
}
