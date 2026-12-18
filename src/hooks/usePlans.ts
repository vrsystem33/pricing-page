import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { publicApi } from '@/lib/api/endpoints';
import type { BillingInterval, PublicPlanDto, PublicPlansResponseDto } from '@/lib/api/types';
import { DEFAULT_COUNTRY, detectCountry, toIntlLocale } from '@/lib/country';
import { toNumber } from '@/lib/format';

export interface PlanPriceView {
  uuid: string;
  /** Amount charged per billing period (monthly price or full-year price). */
  total: number;
  /** Per-month equivalent shown on the cards. */
  monthly: number;
  discountPercent: number;
}

export interface PlanView {
  slug: string;
  name: string;
  recommended: boolean;
  trialDays: number;
  prices: Partial<Record<BillingInterval, PlanPriceView>>;
  limits: PublicPlanDto['limits'];
  features: PublicPlanDto['features'];
}

export interface PlansView {
  country: string;
  currency: string;
  locale: string;
  plans: PlanView[];
  maxYearlyDiscount: number;
}

function toView(dto: PublicPlanDto): PlanView {
  const prices: PlanView['prices'] = {};

  const monthly = dto.prices.monthly;
  if (monthly) {
    const value = toNumber(monthly.price);
    prices.monthly = { uuid: monthly.uuid, total: value, monthly: value, discountPercent: 0 };
  }

  const yearly = dto.prices.yearly;
  if (yearly) {
    const value = toNumber(yearly.price);
    prices.yearly = {
      uuid: yearly.uuid,
      total: value,
      monthly: value / 12,
      discountPercent: yearly.discount_percent ?? 0,
    };
  }

  return {
    slug: dto.slug,
    name: dto.name,
    recommended: dto.recommended,
    trialDays: dto.trial_days,
    prices,
    limits: dto.limits,
    features: dto.features,
  };
}

async function loadPlans(country: string | null, signal?: AbortSignal): Promise<PublicPlansResponseDto> {
  const result = await publicApi.getPlans(country, signal);
  if (result.plans.length === 0 && result.country !== DEFAULT_COUNTRY) {
    return publicApi.getPlans(DEFAULT_COUNTRY, signal);
  }
  return result;
}

/**
 * Loads plans for the visitor's country (URL override, then time zone, then the API's geo
 * resolution). The UI language only drives number formatting, never the catalog region.
 */
export function usePlans() {
  const { i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? i18n.language;
  const requestedCountry = useMemo(() => detectCountry(), []);
  const locale = toIntlLocale(language);

  return useQuery({
    queryKey: ['public-plans', requestedCountry ?? 'auto'],
    queryFn: ({ signal }) => loadPlans(requestedCountry, signal),
    staleTime: 5 * 60 * 1000,
    retry: 1,
    select: (data): PlansView => {
      const plans = data.plans
        .filter((plan) => plan.prices.monthly || plan.prices.yearly)
        .map(toView);
      return {
        country: data.country,
        currency: data.currency,
        locale,
        plans,
        maxYearlyDiscount: Math.max(0, ...plans.map((p) => p.prices.yearly?.discountPercent ?? 0)),
      };
    },
  });
}
