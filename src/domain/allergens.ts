export const ALLERGENS = [
  { id: 'celery', label: 'Celery' },
  { id: 'gluten', label: 'Gluten', long: 'Cereals containing gluten' },
  { id: 'crustaceans', label: 'Crustaceans' },
  { id: 'eggs', label: 'Eggs' },
  { id: 'fish', label: 'Fish' },
  { id: 'lupin', label: 'Lupin' },
  { id: 'milk', label: 'Milk' },
  { id: 'molluscs', label: 'Molluscs' },
  { id: 'mustard', label: 'Mustard' },
  { id: 'tree-nuts', label: 'Tree nuts' },
  { id: 'peanuts', label: 'Peanuts' },
  { id: 'sesame', label: 'Sesame' },
  { id: 'soya', label: 'Soya' },
  { id: 'sulphites', label: 'Sulphites' },
] as const;

export type AllergenId = (typeof ALLERGENS)[number]['id'];
export const ALLERGEN_IDS = ALLERGENS.map((a) => a.id) as [AllergenId, ...AllergenId[]];
const order = new Map(ALLERGEN_IDS.map((id, index) => [id, index]));
const labels = new Map<string, string>(ALLERGENS.map((a) => [a.id, a.label]));

export const isAllergen = (value: string): value is AllergenId => order.has(value as AllergenId);
export const allergenLabel = (id: string) => labels.get(id) ?? id;
export const sortAllergens = (ids: Iterable<string>) =>
  [...new Set(ids)].filter(isAllergen).sort((a, b) => order.get(a)! - order.get(b)!);

/** "milk, cereals containing gluten and tree nuts" — one sentence for screen readers. */
export function allergenSentence(ids: readonly string[]) {
  const names = sortAllergens(ids).map((id) => {
    const a = ALLERGENS.find((x) => x.id === id)!;
    return ('long' in a ? a.long : a.label).toLowerCase();
  });
  if (!names.length) return 'No listed allergens';
  const list = names.length === 1 ? names[0] : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
  return `Contains ${list}`;
}

export interface AllergenGraph {
  ingredients: ReadonlyMap<string, { name: string; allergens: readonly string[] }>;
  recipes: ReadonlyMap<string, { lines: readonly { ingredientId?: string | null; prepId?: string | null }[] }>;
}

export const MAX_PREP_DEPTH = 8;

/**
 * ADR 001: a dish's allergens are the union over its ingredients and preps.
 * Mirrors the recursive SQL query; returns provenance (which ingredients bring each allergen).
 */
export function deriveAllergens(recipeId: string, graph: AllergenGraph) {
  const sources = new Map<AllergenId, Set<string>>();
  const walk = (id: string, path: string[]) => {
    if (path.length > MAX_PREP_DEPTH) return;
    for (const line of graph.recipes.get(id)?.lines ?? []) {
      if (line.ingredientId) {
        const ingredient = graph.ingredients.get(line.ingredientId);
        for (const a of ingredient?.allergens ?? []) {
          if (!isAllergen(a)) continue;
          if (!sources.has(a)) sources.set(a, new Set());
          sources.get(a)!.add(ingredient!.name);
        }
      } else if (line.prepId && !path.includes(line.prepId)) {
        walk(line.prepId, [...path, line.prepId]);
      }
    }
  };
  walk(recipeId, [recipeId]);
  const contains = sortAllergens(sources.keys());
  return { contains, sources: new Map(contains.map((a) => [a, [...sources.get(a)!].sort()])) };
}

/** True if adding `prepId` as a line of `recipeId` would create a cycle. */
export function wouldCycle(recipeId: string, prepId: string, graph: AllergenGraph): boolean {
  if (recipeId === prepId) return true;
  const seen = new Set<string>();
  const stack = [prepId];
  while (stack.length) {
    const id = stack.pop()!;
    if (id === recipeId) return true;
    if (seen.has(id)) continue;
    seen.add(id);
    for (const line of graph.recipes.get(id)?.lines ?? []) if (line.prepId) stack.push(line.prepId);
  }
  return false;
}
