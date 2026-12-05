import { and, count, eq, sql } from 'drizzle-orm';
import { dec } from '@/domain/decimal';
import { DomainError } from '@/domain/errors';
import { baseOf, toBase } from '@/domain/units';
import { ingredientInput, parse } from '@/domain/validation';
import { db } from '@/server/db/client';
import { pgCode } from '@/server/db/errors';
import { ingredients, priceChanges, recipeLines } from '@/server/db/schema';
import type { Actor } from './auth';

export const LIMITS = { ingredients: 300, recipes: 200, menus: 10, versions: 200 };

export async function saveIngredient(actor: Actor, id: string | null, input: unknown) {
  const data = parse(ingredientInput, input);
  const baseUnit = baseOf(data.packUnit);
  const values = {
    name: data.name, category: data.category, baseUnit, packUnit: data.packUnit,
    packSize: toBase(data.packSize, data.packUnit, baseUnit).toFixed(4),
    packPrice: dec(data.packPrice).toFixed(4),
    density: data.density ?? null,
    allergens: data.allergens,
    updatedAt: new Date(),
  };
  try {
    return await db.transaction(async (tx) => {
      if (!id) {
        const [{ n }] = await tx.select({ n: count() }).from(ingredients).where(eq(ingredients.cafeId, actor.cafeId));
        if (n >= LIMITS.ingredients) throw new DomainError('LIMIT');
        const [row] = await tx.insert(ingredients).values({ ...values, cafeId: actor.cafeId }).returning();
        return { ingredient: row, affected: 0 };
      }
      const [old] = await tx.select().from(ingredients)
        .where(and(eq(ingredients.id, id), eq(ingredients.cafeId, actor.cafeId))).for('update');
      if (!old) throw new DomainError('NOT_FOUND');
      if (old.baseUnit !== baseUnit) {
        const [{ n }] = await tx.select({ n: count() }).from(recipeLines).where(eq(recipeLines.ingredientId, id));
        if (n > 0) throw new DomainError('INVALID_INPUT', { packUnit: `Recipes measure this in ${old.baseUnit === 'pc' ? 'pieces' : old.baseUnit}. Keep the same kind of unit.` });
      }
      const [row] = await tx.update(ingredients).set(values).where(eq(ingredients.id, id)).returning();
      const priceMoved = !dec(old.packPrice).eq(row.packPrice) || !dec(old.packSize).eq(row.packSize);
      if (priceMoved) {
        await tx.insert(priceChanges).values({
          cafeId: actor.cafeId, ingredientId: id, oldPrice: old.packPrice, newPrice: row.packPrice,
          oldPackSize: old.packSize, newPackSize: row.packSize,
        });
      }
      return { ingredient: row, affected: priceMoved ? await recipesUsing(tx, actor.cafeId, id) : 0 };
    });
  } catch (error) {
    if (pgCode(error) === '23505') throw new DomainError('DUPLICATE_NAME', { name: 'You already have an ingredient with this name' });
    throw error;
  }
}

/** Number of recipes whose cost depends on the ingredient, directly or through preps. */
export async function recipesUsing(conn: Pick<typeof db, 'execute'>, cafeId: string, ingredientId: string) {
  const { rows } = await conn.execute<{ n: number }>(sql`
    WITH RECURSIVE users_of(recipe_id, depth) AS (
      SELECT l.recipe_id, 0 FROM recipe_lines l JOIN recipes r ON r.id = l.recipe_id
      WHERE l.ingredient_id = ${ingredientId} AND r.cafe_id = ${cafeId}
      UNION
      SELECT l.recipe_id, u.depth + 1 FROM users_of u JOIN recipe_lines l ON l.prep_id = u.recipe_id WHERE u.depth < 8
    ) SELECT count(DISTINCT recipe_id)::int AS n FROM users_of`);
  return Number(rows[0]?.n ?? 0);
}

export async function deleteIngredient(actor: Actor, id: string) {
  try {
    const deleted = await db.delete(ingredients).where(and(eq(ingredients.id, id), eq(ingredients.cafeId, actor.cafeId))).returning({ id: ingredients.id });
    if (!deleted.length) throw new DomainError('NOT_FOUND');
  } catch (error) {
    if (pgCode(error) === '23503') throw new DomainError('IN_USE');
    throw error;
  }
}
