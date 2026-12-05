import { dec, type Decimal, type Numeric } from './decimal';

export const UNITS = ['g', 'kg', 'ml', 'l', 'pc'] as const;
export type Unit = (typeof UNITS)[number];
export type BaseUnit = 'g' | 'ml' | 'pc';

const table: Record<Unit, { base: BaseUnit; factor: number; label: string }> = {
  g: { base: 'g', factor: 1, label: 'g' },
  kg: { base: 'g', factor: 1000, label: 'kg' },
  ml: { base: 'ml', factor: 1, label: 'ml' },
  l: { base: 'ml', factor: 1000, label: 'L' },
  pc: { base: 'pc', factor: 1, label: 'pc' },
};

export const isUnit = (value: string): value is Unit => value in table;
export const baseOf = (unit: Unit): BaseUnit => table[unit].base;
export const unitLabel = (unit: Unit) => table[unit].label;
export const unitsFor = (base: BaseUnit, hasDensity = false): Unit[] =>
  UNITS.filter((u) => baseOf(u) === base || (hasDensity && base !== 'pc' && baseOf(u) !== 'pc'));

export class UnitError extends Error {
  constructor(
    readonly code: 'NEEDS_DENSITY' | 'INCOMPATIBLE',
    readonly from: Unit,
    readonly to: BaseUnit,
  ) {
    super(code);
  }
}

/** Exact conversion into the target base unit. Mass↔volume needs a density in g per ml (ADR 003). */
export function toBase(quantity: Numeric, unit: Unit, target: BaseUnit, densityGPerMl?: Numeric | null): Decimal {
  const { base, factor } = table[unit];
  const inOwnBase = dec(quantity).times(factor);
  if (base === target) return inOwnBase;
  if (base === 'pc' || target === 'pc') throw new UnitError('INCOMPATIBLE', unit, target);
  if (densityGPerMl == null || dec(densityGPerMl).lte(0)) throw new UnitError('NEEDS_DENSITY', unit, target);
  return base === 'ml' ? inOwnBase.times(densityGPerMl) : inOwnBase.div(densityGPerMl);
}

/** Express a base quantity in a friendlier unit for display (1500 g → 1.5 kg). */
export function fromBase(quantity: Numeric, unit: Unit): Decimal {
  return dec(quantity).div(table[unit].factor);
}

export function formatQuantity(quantity: Numeric, unit: Unit) {
  const q = dec(quantity);
  const text = q.toDecimalPlaces(3).toString();
  return `${text} ${unitLabel(unit)}`;
}

export function unitErrorMessage(error: UnitError, ingredient: string) {
  if (error.code === 'INCOMPATIBLE') {
    return `${ingredient} is counted in ${error.to === 'pc' ? 'pieces' : error.to}. Use ${error.to === 'pc' ? 'pc' : `${error.to} or a unit of the same kind`}.`;
  }
  const want = error.to === 'g' ? 'grams' : 'millilitres';
  return `We can't convert ${unitLabel(error.from)} to ${error.to} for ${ingredient} without a density. Use ${want}, or add a density to the ingredient.`;
}
