import { asc, eq, inArray } from 'drizzle-orm';
import type { AllergenGraph } from '@/domain/allergens';
import { deriveAllergens } from '@/domain/allergens';
import { marginBand, marginPercent, recipeCost, type CostBook, type CostRecipe, type Thresholds } from '@/domain/costing';
import type { Db, Tx } from '@/server/db/client';
import { ingredients, recipeLines, recipes } from '@/server/db/schema';

export type CatalogIngredient = typeof ingredients.$inferSelect;
export type CatalogRecipe = typeof recipes.$inferSelect & { lines: (typeof recipeLines.$inferSelect)[] };

/** Everything needed to cost and label a café's recipes, loaded in three queries. */
export async function loadCatalog(db: Db | Tx, cafeId: string) {
  const ingredientRows = await db.select().from(ingredients).where(eq(ingredients.cafeId, cafeId)).orderBy(asc(ingredients.name));
  const recipeRows = await db.select().from(recipes).where(eq(recipes.cafeId, cafeId)).orderBy(asc(recipes.name));
  const ids = recipeRows.map((r) => r.id);
  const lineRows = ids.length
    ? await db.select().from(recipeLines).where(inArray(recipeLines.recipeId, ids)).orderBy(asc(recipeLines.position))
    : [];
  const linesBy = new Map<string, (typeof recipeLines.$inferSelect)[]>();
  for (const line of lineRows) linesBy.set(line.recipeId, [...(linesBy.get(line.recipeId) ?? []), line]);
  const recipeList: CatalogRecipe[] = recipeRows.map((r) => ({ ...r, lines: linesBy.get(r.id) ?? [] }));
  return { ingredients: ingredientRows, recipes: recipeList };
}

export type Catalog = Awaited<ReturnType<typeof loadCatalog>>;

export function toCostRecipe(r: Pick<CatalogRecipe, 'id' | 'name' | 'kind' | 'sellPrice' | 'yieldQuantity' | 'yieldUnit'> & { lines: readonly { ingredientId: string | null; prepId: string | null; quantity: string; unit: CostRecipe['lines'][number]['unit'] }[] }): CostRecipe {
  return {
    id: r.id, name: r.name, kind: r.kind, sellPrice: r.sellPrice, yieldQuantity: r.yieldQuantity, yieldUnit: r.yieldUnit,
    lines: r.lines.map((l) => ({ ingredientId: l.ingredientId, prepId: l.prepId, quantity: l.quantity, unit: l.unit })),
  };
}

export function costBook(catalog: Catalog): CostBook {
  return {
    ingredients: new Map(catalog.ingredients.map((i) => [i.id, {
      id: i.id, name: i.name, baseUnit: i.baseUnit, packSize: i.packSize, packPrice: i.packPrice, density: i.density,
    }])),
    recipes: new Map(catalog.recipes.map((r) => [r.id, toCostRecipe(r)])),
  };
}

export function allergenGraph(catalog: Catalog): AllergenGraph {
  return {
    ingredients: new Map(catalog.ingredients.map((i) => [i.id, { name: i.name, allergens: i.allergens }])),
    recipes: new Map(catalog.recipes.map((r) => [r.id, { lines: r.lines }])),
  };
}

/** Cost, margin, band and derived allergens for every recipe. */
export function summarise(catalog: Catalog, thresholds: Thresholds) {
  const book = costBook(catalog);
  const graph = allergenGraph(catalog);
  return catalog.recipes.map((recipe) => {
    const cost = recipeCost(book.recipes.get(recipe.id)!, book);
    const margin = recipe.kind === 'dish' && !cost.errors.length ? marginPercent(recipe.sellPrice, cost.total) : null;
    return {
      recipe,
      cost: cost.total,
      errors: cost.errors,
      margin,
      band: marginBand(margin, thresholds),
      allergens: deriveAllergens(recipe.id, graph).contains,
    };
  });
}
export type RecipeSummary = ReturnType<typeof summarise>[number];
