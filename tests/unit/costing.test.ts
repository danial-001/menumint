import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { lineCost, marginBand, marginPercent, recipeCost } from '@/domain/costing';
import { dec } from '@/domain/decimal';
import { formatMoney, formatUnitPrice } from '@/domain/money';
import { fromBase, toBase, UnitError } from '@/domain/units';
import { book, recipes } from './fixtures';

const latte = recipes.find((r) => r.id === 'latte')!;

describe('recipe costing', () => {
  it('costs the latte exactly like the explainer: $0.43 + $0.40 + $0.09', () => {
    const result = recipeCost(latte, book);
    expect(result.errors).toEqual([]);
    expect(result.lines.map((l) => l.cost!.toFixed(4))).toEqual(['0.4320', '0.4000', '0.0900']);
    expect(formatMoney(result.total, 'USD')).toBe('$0.92');
    expect(marginPercent('4.50', result.total)!.toFixed(1)).toBe('79.5');
  });

  it('flows prep cost through its yield', () => {
    // pesto: 2.50 + 1.95 + 1.35 = 5.80 for 300 g → 0.019333/g; 30 g = 0.58; flour 120 g of 1500 g at 1.95 = 0.156
    const sandwich = recipes.find((r) => r.id === 'sandwich')!;
    const result = recipeCost(sandwich, book);
    expect(result.lines[0].cost!.toFixed(4)).toBe('0.5800');
    expect(result.lines[1].cost!.toFixed(4)).toBe('0.1560');
    expect(formatMoney(result.total, 'USD')).toBe('$0.74');
  });

  it('converts kg↔g and L↔ml exactly', () => {
    expect(toBase('1.5', 'kg', 'g').toString()).toBe('1500');
    expect(toBase('0.25', 'l', 'ml').toString()).toBe('250');
    expect(fromBase('1500', 'kg').toString()).toBe('1.5');
  });

  it('uses a density for mass↔volume only when the ingredient has one', () => {
    expect(toBase('100', 'g', 'ml', '1.03').toFixed(4)).toBe('97.0874');
    expect(() => toBase('100', 'g', 'ml')).toThrow(UnitError);
    const refused = lineCost({ ingredientId: 'flour', quantity: '200', unit: 'ml' }, book);
    expect(refused.error).toMatch(/can't convert ml to g for Plain flour without a density/);
    const counted = lineCost({ ingredientId: 'cup', quantity: '2', unit: 'g' }, book);
    expect(counted.error).toMatch(/counted in pieces/);
  });

  it('refuses a prep that uses itself', () => {
    const loop = { ...recipes[1], lines: [{ prepId: 'pesto', quantity: '1', unit: 'g' as const }] };
    const local = { ...book, recipes: new Map([...book.recipes, ['pesto', loop]]) };
    expect(recipeCost(loop, local).errors[0]).toMatch(/would use itself/);
  });

  it('bands margins with editable thresholds', () => {
    expect(marginBand(dec(79.6))).toBe('healthy');
    expect(marginBand(dec(64.9))).toBe('thin');
    expect(marginBand(dec(49.99))).toBe('low');
    expect(marginBand(dec(60), { healthyFrom: 55, thinFrom: 40 })).toBe('healthy');
    expect(marginPercent(null, 1)).toBeNull();
  });

  it('formats unit prices the way owners buy', () => {
    expect(formatUnitPrice('0.024', 'g', 'USD')).toBe('$24.00 / kg');
    expect(formatUnitPrice('0.002', 'ml', 'GBP')).toBe('£2.00 / L');
    expect(formatUnitPrice('0.09', 'pc', 'EUR')).toBe('€0.09 / pc');
  });
});

describe('costing properties (fast-check)', () => {
  const qty = fc.integer({ min: 1, max: 5_000_000 }).map((n) => (n / 1000).toString());
  const units = fc.constantFrom('g', 'kg') ;

  it('unit round-trips are exact', () => {
    fc.assert(fc.property(qty, (q) => {
      expect(fromBase(toBase(q, 'kg', 'g'), 'kg').eq(q)).toBe(true);
      expect(fromBase(toBase(q, 'l', 'ml'), 'l').eq(q)).toBe(true);
    }));
  });

  it('line order never changes a total', () => {
    fc.assert(fc.property(fc.array(fc.record({ q: qty, u: units }), { minLength: 1, maxLength: 8 }), (rows) => {
      const lines = rows.map((r) => ({ ingredientId: 'beans', quantity: r.q, unit: r.u as 'g' | 'kg' }));
      const a = recipeCost({ ...latte, lines }, book).total;
      const b = recipeCost({ ...latte, lines: [...lines].reverse() }, book).total;
      expect(a.eq(b)).toBe(true);
    }));
  });

  it('scaling every quantity by k scales the cost by k', () => {
    fc.assert(fc.property(fc.integer({ min: 2, max: 40 }), (k) => {
      const scaled = latte.lines.map((l) => ({ ...l, quantity: dec(l.quantity).times(k).toString() }));
      const base = recipeCost(latte, book).total;
      expect(recipeCost({ ...latte, lines: scaled }, book).total.eq(base.times(k))).toBe(true);
    }));
  });

  it('display rounding is within half a cent and happens once', () => {
    fc.assert(fc.property(fc.integer({ min: 0, max: 10_000_000 }), (n) => {
      const value = dec(n).div(10_000);
      const shown = dec(formatMoney(value, 'USD').replace(/[$,]/g, ''));
      expect(shown.minus(value).abs().lte('0.005')).toBe(true);
    }));
  });
});

describe('suggestedPrice', () => {
  it('finds the lowest 10-cent price that reaches the target', async () => {
    const { suggestedPrice, marginPercent } = await import('@/domain/costing');
    const price = suggestedPrice('3.413474', 70)!;
    expect(price.toFixed(2)).toBe('11.40');
    expect(marginPercent(price, '3.413474')!.gte(70)).toBe(true);
    expect(marginPercent(price.minus('0.10'), '3.413474')!.lt(70)).toBe(true);
  });
  it('returns null when no price can reach the target', async () => {
    const { suggestedPrice } = await import('@/domain/costing');
    expect(suggestedPrice('2', 100)).toBeNull();
  });
});
