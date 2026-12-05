import { sql } from 'drizzle-orm';
import { MAX_PREP_DEPTH, sortAllergens } from '@/domain/allergens';
import type { Db, Tx } from '@/server/db/client';

/**
 * ADR 001 — authoritative allergen derivation in SQL: walk preps recursively (cycle-guarded,
 * depth-limited), then union the allergens of every ingredient reached.
 */
export async function allergensFor(db: Db | Tx, cafeId: string, recipeIds: string[]) {
  const result = new Map<string, string[]>(recipeIds.map((id) => [id, []]));
  if (!recipeIds.length) return result;
  const { rows } = await db.execute<{ root: string; allergens: string[] | string }>(sql`
    WITH RECURSIVE walk(root, recipe_id, depth, path) AS (
      SELECT r.id, r.id, 0, ARRAY[r.id]
      FROM recipes r
      WHERE r.cafe_id = ${cafeId} AND r.id = ANY(ARRAY[${sql.join(recipeIds.map((id) => sql`${id}`), sql`, `)}]::uuid[])
      UNION ALL
      SELECT w.root, l.prep_id, w.depth + 1, w.path || l.prep_id
      FROM walk w
      JOIN recipe_lines l ON l.recipe_id = w.recipe_id
      WHERE l.prep_id IS NOT NULL AND NOT l.prep_id = ANY(w.path) AND w.depth < ${MAX_PREP_DEPTH}
    )
    SELECT w.root, array_agg(DISTINCT a)::text[] AS allergens
    FROM walk w
    JOIN recipe_lines l ON l.recipe_id = w.recipe_id
    JOIN ingredients i ON i.id = l.ingredient_id
    CROSS JOIN LATERAL unnest(i.allergens) AS a
    GROUP BY w.root
  `);
  for (const row of rows) {
    const list = Array.isArray(row.allergens) ? row.allergens : String(row.allergens).replace(/[{}]/g, '').split(',').filter(Boolean);
    result.set(row.root, sortAllergens(list));
  }
  return result;
}
