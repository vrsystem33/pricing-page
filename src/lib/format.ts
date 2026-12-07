export interface PriceParts {
  symbol: string;
  amount: string;
}

function formatter(value: number, currency: string, locale: string): Intl.NumberFormat {
  const fractionDigits = Number.isInteger(value) ? 0 : 2;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: 2,
  });
}

export function formatCurrency(value: number, currency: string, locale: string): string {
  return formatter(value, currency, locale).format(value);
}

/** Splits a price into currency symbol and number, to fit the existing "$ 49 /month" markup. */
export function formatPriceParts(value: number, currency: string, locale: string): PriceParts {
  const parts = formatter(value, currency, locale).formatToParts(value);
  const symbol = parts.find((p) => p.type === 'currency')?.value ?? currency;
  const amount = parts
    .filter((p) => p.type !== 'currency' && p.type !== 'literal')
    .map((p) => p.value)
    .join('');
  return { symbol, amount };
}

export function toNumber(value: number | string | undefined | null): number {
  const parsed = typeof value === 'number' ? value : Number.parseFloat(value ?? '');
  return Number.isFinite(parsed) ? parsed : 0;
}
