import { dec, type Numeric } from './decimal';

export const CURRENCIES = ['USD', 'GBP', 'EUR', 'PKR'] as const;
export type Currency = (typeof CURRENCIES)[number];

const formatters = new Map<string, Intl.NumberFormat>();
function formatter(currency: Currency, digits: number) {
  const key = `${currency}:${digits}`;
  if (!formatters.has(key)) {
    formatters.set(key, new Intl.NumberFormat('en-US', {
      style: 'currency', currency, minimumFractionDigits: digits, maximumFractionDigits: digits,
    }));
  }
  return formatters.get(key)!;
}

/** Round once, half-up, at display (ADR 003). */
export function formatMoney(value: Numeric, currency: Currency, digits = 2) {
  const fixed = dec(value).toDecimalPlaces(digits).toFixed(digits);
  return formatter(currency, digits).format(Number(fixed));
}

/** Unit prices like $0.0240 / g read better as $24.00 / kg. */
export function formatUnitPrice(perBase: Numeric, base: 'g' | 'ml' | 'pc', currency: Currency) {
  if (base === 'pc') return `${formatMoney(perBase, currency)} / pc`;
  return `${formatMoney(dec(perBase).times(1000), currency)} / ${base === 'g' ? 'kg' : 'L'}`;
}

export const toPrice = (value: Numeric) => dec(value).toDecimalPlaces(2).toFixed(2);
