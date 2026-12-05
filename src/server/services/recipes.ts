import { and, count, eq } from 'drizzle-orm';
import { wouldCycle } from '@/domain/allergens';
import { recipeCost } from '@/domain/costing';
import { DomainError } from '@/domain/errors';
import { parse, recipeInput } from '@/domain/validation';
import { db } from '@/server/db/client';
import { pgCode, pgMessage } from '@/server/db/errors';
import { recipeLines, recipes } from '@/server/db/schema';
import type { Actor } from './auth';
import { allergenGraph, costBook, loadCatalog } from './catalog';
import { LIMITS } from './ingredients';

export async function saveRecipe(actor: Actor, id: string | null, input: unknown) {
  const data = parse(recipeInput, input);
  try {
    return await db.transaction(async (tx) => {
      const catalog = await loadCatalog(tx, actor.cafeId);
      if (id && !catalog.recipes.some((r) => r.id === id)) throw new DomainError('NOT_FOUND');
      if (!id && catalog.recipes.length >= LIMITS.recipes) throw new DomainError('LIMIT');
      const known = new Set(catalog.ingredients.map((i) => i.id));
      const preps = new Set(catalog.recipes.filter((r) => r.kind === 'prep').map((r) => r.id));
      data.lines.forEach((line, index) => {
        if (line.ingredientId && !known.has(line.ingredientId)) throw new DomainError('INVALID_INPUT', { [`lines.${index}`]: 'Ingredient not found' });
        if (line.prepId && !preps.has(line.prepId)) throw new DomainError('INVALID_INPUT', { [`lines.${index}`]: 'Prep not found' });
      });

      const recipeId = id ?? crypto.randomUUID();
      const graph = allergenGraph(catalog);
      for (const line of data.lines) if (line.prepId && wouldCycle(recipeId, line.prepId, graph)) throw new DomainError('CYCLE');

      const draft = {
        id: recipeId, name: data.name, kind: data.kind,
        sellPrice: data.kind === 'dish' ? data.sellPrice! : null,
        yieldQuantity: data.kind === 'prep' ? data.yieldQuantity! : null,
        yieldUnit: data.kind === 'prep' ? data.yieldUnit! : null,
        lines: data.lines.map((l) => ({ ingredientId: l.ingredientId ?? null, prepId: l.prepId ?? null, quantity: l.quantity, unit: l.unit })),
      };
      const book = costBook(catalog);
      const local = { ...book, recipes: new Map([...book.recipes, [recipeId, draft]]) };
      const costed = recipeCost(draft, local);
      const fields: Record<string, string> = {};
      costed.lines.forEach((l, index) => { if (l.error) fields[`lines.${index}`] = l.error; });
      if (Object.keys(fields).length) throw new DomainError('COSTING', fields);

      const values = {
        name: data.name, kind: data.kind, description: data.description, sellPrice: draft.sellPrice,
        yieldQuantity: draft.yieldQuantity, yieldUnit: draft.yieldUnit, mayContain: data.mayContain, updatedAt: new Date(),
      };
      if (id) {
        await tx.update(recipes).set(values).where(and(eq(recipes.id, id), eq(recipes.cafeId, actor.cafeId)));
        await tx.delete(recipeLines).where(eq(recipeLines.recipeId, id));
      } else {
        await tx.insert(recipes).values({ ...values, id: recipeId, cafeId: actor.cafeId });
      }
      if (draft.lines.length) {
        await tx.insert(recipeLines).values(draft.lines.map((l, position) => ({ ...l, recipeId, position })));
      }
      return { id: recipeId, cost: costed.total };
    });
  } catch (error) {
    const code = pgCode(error);
    if (code === '23505') throw new DomainError('DUPLICATE_NAME', { name: 'You already have a recipe with this name' });
    if (code === '23514' && /cycle/.test(pgMessage(error))) throw new DomainError('CYCLE');
    if (code === '23514' && /used by other recipes|on a menu/.test(pgMessage(error))) {
      throw new DomainError('INVALID_INPUT', { kind: /menu/.test(pgMessage(error)) ? 'This dish is on a menu. Remove it there first.' : 'Other recipes use this prep, so it must stay a prep.' });
    }
    if (code === '23503') throw new DomainError('IN_USE');
    throw error;
  }
}

export async function deleteRecipe(actor: Actor, id: string) {
  try {
    const deleted = await db.delete(recipes).where(and(eq(recipes.id, id), eq(recipes.cafeId, actor.cafeId))).returning({ id: recipes.id });
    if (!deleted.length) throw new DomainError('NOT_FOUND');
  } catch (error) {
    if (pgCode(error) === '23503') throw new DomainError('IN_USE');
    throw error;
  }
}

export async function recipeCount(actor: Actor) {
  const [{ n }] = await db.select({ n: count() }).from(recipes).where(eq(recipes.cafeId, actor.cafeId));
  return n;
}
