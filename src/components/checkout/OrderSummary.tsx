import { useTranslation } from 'react-i18next';
import { formatCurrency } from '@/lib/format';
import type { BillingInterval } from '@/lib/api/types';

interface OrderSummaryProps {
  planName: string;
  interval: BillingInterval;
  currency: string;
  locale: string;
  subtotal: number;
  total: number;
  trialDays: number;
}

export default function OrderSummary({
  planName,
  interval,
  currency,
  locale,
  subtotal,
  total,
  trialDays,
}: OrderSummaryProps) {
  const { t } = useTranslation();
  const discount = Math.max(0, subtotal - total);
  const period = t(interval === 'yearly' ? 'checkout.perPeriodYearly' : 'checkout.perPeriodMonthly');

  return (
    <div className="glass-card rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{t('checkout.planLabel')}</p>
          <p className="text-lg font-display font-bold text-foreground">{planName}</p>
        </div>
        <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
          {t(interval === 'yearly' ? 'pricing.yearly' : 'pricing.monthly')}
        </span>
      </div>

      <dl className="space-y-2 text-sm border-t border-border pt-3">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">{t('checkout.subtotal')}</dt>
          <dd className="text-foreground">{formatCurrency(subtotal, currency, locale)}</dd>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-accent">
            <dt>{t('checkout.discount')}</dt>
            <dd>-{formatCurrency(discount, currency, locale)}</dd>
          </div>
        )}
        <div className="flex justify-between items-baseline pt-1">
          <dt className="font-semibold text-foreground">{t('checkout.total')}</dt>
          <dd className="text-right">
            <span className="text-xl font-display font-bold text-foreground">
              {formatCurrency(total, currency, locale)}
            </span>{' '}
            <span className="text-xs text-muted-foreground">{period}</span>
          </dd>
        </div>
      </dl>

      {trialDays > 0 && (
        <p className="text-xs text-accent">{t('checkout.trial', { days: trialDays })}</p>
      )}
    </div>
  );
}
