import { dec, Decimal, type Numeric } from './decimal';
import { MAX_PREP_DEPTH } from './allergens';
import { baseOf, toBase, UnitError, unitErrorMessage, type BaseUnit, type Unit } from './units';

export interface CostIngredient {
  id: string;
  name: string;
  baseUnit: BaseUnit;
  packSize: string; // in base unit
  packPrice: string;
  density?: string | null;
}
export interface CostLine {
  ingredientId?: string | null;
  prepId?: string | null;
  quantity: string;
  unit: Unit;
}
export interface CostRecipe {
  id: string;
  name: string;
  kind: 'dish' | 'prep';
  sellPrice?: string | null;
  yieldQuantity?: string | null;
  yieldUnit?: Unit | null;
  lines: readonly CostLine[];
}
export interface CostBook {
  ingredients: ReadonlyMap<string, CostIngredient>;
  recipes: ReadonlyMap<string, CostRecipe>;
}

export type LineCost = { cost: Decimal; error?: undefined } | { cost: null; error: string };

export const unitCost = (ingredient: Pick<CostIngredient, 'packPrice' | 'packSize'>) =>
  dec(ingredient.packPrice).div(ingredient.packSize);

function prepUnitCost(prep: CostRecipe, book: CostBook, path: string[]): { base: BaseUnit; cost: Decimal } | string {
  if (!prep.yieldQuantity || !prep.yieldUnit || dec(prep.yieldQuantity).lte(0)) return `${prep.name} needs a yield.`;
  const base = baseOf(prep.yieldUnit);
  const total = recipeCost(prep, book, path);
  if (total.errors.length) return `${prep.name} has a costing problem.`;
  return { base, cost: total.total.div(toBase(prep.yieldQuantity, prep.yieldUnit, base)) };
}

export function lineCost(line: CostLine, book: CostBook, path: string[] = []): LineCost {
  try {
    if (dec(line.quantity).lte(0)) return { cost: null, error: 'Quantity must be more than zero.' };
  } catch {
    return { cost: null, error: 'Enter a number.' };
  }
  if (line.ingredientId) {
    const ingredient = book.ingredients.get(line.ingredientId);
    if (!ingredient) return { cost: null, error: 'Ingredient not found.' };
    try {
      const qty = toBase(line.quantity, line.unit, ingredient.baseUnit, ingredient.density);
      return { cost: qty.times(unitCost(ingredient)) };
    } catch (error) {
      if (error instanceof UnitError) return { cost: null, error: unitErrorMessage(error, ingredient.name) };
      throw error;
    }
  }
  const prep = line.prepId ? book.recipes.get(line.prepId) : undefined;
  if (!prep) return { cost: null, error: 'Prep not found.' };
  if (path.includes(prep.id) || path.length > MAX_PREP_DEPTH) return { cost: null, error: `${prep.name} would use itself.` };
  const per = prepUnitCost(prep, book, [...path, prep.id]);
  if (typeof per === 'string') return { cost: null, error: per };
  try {
    return { cost: toBase(line.quantity, line.unit, per.base).times(per.cost) };
  } catch (error) {
    if (error instanceof UnitError) return { cost: null, error: unitErrorMessage(error, prep.name) };
    throw error;
  }
}

export function recipeCost(recipe: CostRecipe, book: CostBook, path: string[] = [recipe.id]) {
  const lines = recipe.lines.map((line) => lineCost(line, book, path));
  const errors = lines.flatMap((l) => (l.error ? [l.error] : []));
  const total = lines.reduce((sum, l) => (l.cost ? sum.plus(l.cost) : sum), new Decimal(0));
  return { lines, total, errors };
}

/** Margin as a percentage of the sell price, or null when there is no price. */
export function marginPercent(sellPrice: Numeric | null | undefined, cost: Numeric): Decimal | null {
  if (sellPrice == null || sellPrice === '') return null;
  const price = dec(sellPrice);
  if (price.lte(0)) return null;
  return price.minus(cost).div(price).times(100);
}

export type MarginBand = 'healthy' | 'thin' | 'low';
export interface Thresholds {
  healthyFrom: Numeric;
  thinFrom: Numeric;
}
export const DEFAULT_THRESHOLDS: Thresholds = { healthyFrom: 65, thinFrom: 50 };

export function marginBand(margin: Decimal | null, t: Thresholds = DEFAULT_THRESHOLDS): MarginBand | null {
  if (margin == null) return null;
  if (margin.gte(t.healthyFrom)) return 'healthy';
  if (margin.gte(t.thinFrom)) return 'thin';
  return 'low';
}

export const formatPercent = (value: Decimal | null) => (value == null ? '—' : `${value.toDecimalPlaces(1).toFixed(1)}%`);

/**
 * The lowest price, rounded up to the next 10 cents, that brings a dish back to the target margin.
 * price = cost / (1 − target%). Null when the target is 100% or more (no price can reach it).
 */
export function suggestedPrice(cost: Numeric, targetPercent: Numeric): Decimal | null {
  const keep = dec(1).minus(dec(targetPercent).div(100));
  if (keep.lte(0)) return null;
  return dec(cost).div(keep).times(10).ceil().div(10);
}
