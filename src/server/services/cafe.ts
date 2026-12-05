import { eq, sql } from 'drizzle-orm';
import { DomainError } from '@/domain/errors';
import { parse, settingsInput } from '@/domain/validation';
import { db } from '@/server/db/client';
import { cafes, users } from '@/server/db/schema';
import type { Actor } from './auth';

export async function saveSettings(actor: Actor, input: unknown) {
  const data = parse(settingsInput, input);
  await db.update(cafes).set({
    name: data.name, currency: data.currency, healthyFrom: String(data.healthyFrom), thinFrom: String(data.thinFrom),
  }).where(eq(cafes.id, actor.cafeId));
}

/** The only path allowed to remove published versions (ADR 002): it sets menumint.purge for this transaction. */
export async function deleteCafe(actor: Actor, confirmation: string) {
  if (confirmation.trim() !== actor.cafeName) throw new DomainError('CONFIRM', { confirm: 'Type the café name exactly' });
  await db.transaction(async (tx) => {
    await tx.execute(sql`SET LOCAL menumint.purge = 'on'`);
    await tx.execute(sql`UPDATE menus SET live_version_id = NULL WHERE cafe_id = ${actor.cafeId}`);
    await tx.execute(sql`DELETE FROM menus WHERE cafe_id = ${actor.cafeId}`);
    await tx.execute(sql`DELETE FROM recipe_lines WHERE recipe_id IN (SELECT id FROM recipes WHERE cafe_id = ${actor.cafeId})`);
    await tx.delete(users).where(eq(users.id, actor.userId));
  });
}
