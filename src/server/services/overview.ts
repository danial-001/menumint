import { desc, eq } from 'drizzle-orm';
import { canonicalJson } from '@/domain/snapshot';
import { db } from '@/server/db/client';
import { ingredients, priceChanges } from '@/server/db/schema';
import type { Actor } from './auth';
import { listMenus, reviewMenu } from './menus';

/** Menus whose draft differs from what guests currently see. */
export async function menuStatuses(actor: Actor) {
  const list = await listMenus(actor);
  return Promise.all(list.map(async (menu) => {
    const review = await reviewMenu(actor, menu.id);
    const pending = !review?.live ? (review?.draft.sections.some((s) => s.dishes.length) ? review.changes.length : 0) : review.identical ? 0 : review.changes.length || 1;
    return { ...menu, pending, attention: review?.changes.filter((c) => c.severity === 'attention').length ?? 0, review };
  }));
}

export async function recentPriceChanges(actor: Actor, limit = 5) {
  return db.select({ name: ingredients.name, oldPrice: priceChanges.oldPrice, newPrice: priceChanges.newPrice, oldPackSize: priceChanges.oldPackSize, newPackSize: priceChanges.newPackSize, packUnit: ingredients.packUnit, baseUnit: ingredients.baseUnit, changedAt: priceChanges.changedAt })
    .from(priceChanges).innerJoin(ingredients, eq(ingredients.id, priceChanges.ingredientId))
    .where(eq(priceChanges.cafeId, actor.cafeId)).orderBy(desc(priceChanges.changedAt)).limit(limit);
}

export { canonicalJson };
