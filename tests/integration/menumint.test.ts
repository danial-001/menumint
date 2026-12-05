import { and, eq, sql } from 'drizzle-orm';
import { afterAll, describe, expect, it } from 'vitest';
import { deriveAllergens } from '@/domain/allergens';
import { recipeCost } from '@/domain/costing';
import { DomainError } from '@/domain/errors';
import { db, pgPool } from '@/server/db/client';
import { ingredients, menuItems, menuSections, menus, menuVersions, recipeLines, recipes, users } from '@/server/db/schema';
import { allergensFor } from '@/server/queries/allergens';
import { signIn } from '@/server/services/auth';
import { deleteCafe } from '@/server/services/cafe';
import { allergenGraph, costBook, loadCatalog } from '@/server/services/catalog';
import { saveIngredient } from '@/server/services/ingredients';
import { getMenu, listMenus, publicMenu, publishMenu, reviewMenu, saveMenu } from '@/server/services/menus';
import { saveRecipe } from '@/server/services/recipes';
import { newCafe } from './helpers';

afterAll(async () => { await pgPool.end(); });

const dbError = (p: Promise<unknown>) => p.then(() => 'no error', (e) => String(e?.cause?.message ?? e?.message));
const code = (p: Promise<unknown>) => p.then(() => 'ok', (e) => (e instanceof DomainError ? e.code : String(e?.cause?.message ?? e?.message)));

describe('ADR 001 · derived allergens', () => {
  it('SQL recursion and the browser rules agree for every recipe in the example café', async () => {
    const actor = await newCafe();
    const catalog = await loadCatalog(db, actor.cafeId);
    const sqlResult = await allergensFor(db, actor.cafeId, catalog.recipes.map((r) => r.id));
    const graph = allergenGraph(catalog);
    for (const recipe of catalog.recipes) expect(sqlResult.get(recipe.id), recipe.name).toEqual(deriveAllergens(recipe.id, graph).contains);
    const bread = catalog.recipes.find((r) => r.name === 'Banana bread')!;
    expect(sqlResult.get(bread.id)).toEqual(['gluten', 'eggs', 'milk', 'tree-nuts']);
  });

  it('Postgres refuses a prep cycle and cross-café references even from raw SQL', async () => {
    const a = await newCafe();
    const b = await newCafe(true, 'Harbour Kitchen');
    const ca = await loadCatalog(db, a.cafeId);
    const cb = await loadCatalog(db, b.cafeId);
    const pesto = ca.recipes.find((r) => r.name === 'House pesto')!;
    const syrup = ca.recipes.find((r) => r.name === 'Vanilla syrup')!;
    await db.insert(recipeLines).values({ recipeId: syrup.id, prepId: pesto.id, position: 9, quantity: '1', unit: 'g' });
    expect(await dbError(db.insert(recipeLines).values({ recipeId: pesto.id, prepId: syrup.id, position: 9, quantity: '1', unit: 'g' }))).not.toBe('no error');
    expect(await dbError(db.insert(recipeLines).values({ recipeId: pesto.id, ingredientId: cb.ingredients[0].id, position: 9, quantity: '1', unit: 'g' }))).not.toBe('no error');
    const [section] = await db.select({ id: menuSections.id }).from(menuSections).innerJoin(menus, eq(menus.id, menuSections.menuId)).where(eq(menus.cafeId, a.cafeId)).limit(1);
    expect(await dbError(db.insert(menuItems).values({ sectionId: section.id, recipeId: cb.recipes.find((r) => r.kind === 'dish')!.id, position: 99 }))).not.toBe('no error');
    expect(await code(saveRecipe(a, pesto.id, { name: 'House pesto', kind: 'prep', description: '', yieldQuantity: '300', yieldUnit: 'g', mayContain: [], lines: [{ prepId: syrup.id, quantity: '5', unit: 'g' }] }))).toBe('CYCLE');
  });
});

describe('ADR 002 · immutable published versions', () => {
  it('rejects UPDATE and DELETE of a published version, except inside the purge path', async () => {
    const actor = await newCafe();
    const [menu] = await listMenus(actor);
    const [version] = await db.select().from(menuVersions).where(eq(menuVersions.menuId, menu.id));
    expect(await dbError(db.execute(sql`UPDATE menu_versions SET snapshot = '{}'::jsonb WHERE id = ${version.id}`))).toMatch(/immutable/);
    expect(await dbError(db.update(menuVersions).set({ sha256: 'f'.repeat(64) }).where(eq(menuVersions.id, version.id)))).toMatch(/immutable/);
    expect(await dbError(db.delete(menuVersions).where(eq(menuVersions.id, version.id)))).toMatch(/cannot be deleted/);
    expect(await dbError(db.delete(menus).where(eq(menus.id, menu.id)))).toMatch(/cannot be deleted/);
    expect(await dbError(db.execute(sql`TRUNCATE menu_versions CASCADE`))).not.toBe('no error');
    expect(await code(deleteCafe(actor, 'wrong name'))).toBe('CONFIRM');
    await deleteCafe(actor, actor.cafeName);
    expect(await db.select().from(users).where(eq(users.id, actor.userId))).toEqual([]);
    expect(await db.select().from(menuVersions).where(eq(menuVersions.id, version.id))).toEqual([]);
  });

  it('reviews allergen changes first, publishes v2, and serves only published snapshots', async () => {
    const actor = await newCafe();
    const [menu] = await listMenus(actor);
    const review = (await reviewMenu(actor, menu.id))!;
    expect(review.live!.versionNo).toBe(1);
    expect(review.changes[0]).toMatchObject({ group: 'allergens', severity: 'attention', summary: 'Banana bread now contains Tree nuts' });
    expect(review.changes[1]).toMatchObject({ group: 'prices', summary: 'Hot chocolate price changed', before: '$4.40', after: '$4.60' });

    const live = await publicMenu(menu.slug);
    const bread = live!.snapshot.sections.flatMap((s) => s.dishes).find((d) => d.name === 'Banana bread')!;
    expect(bread.allergens).not.toContain('tree-nuts'); // the draft has not leaked

    const published = await publishMenu(actor, menu.id);
    expect(published.versionNo).toBe(2);
    const v2 = await publicMenu(menu.slug);
    expect(v2!.snapshot.sections.flatMap((s) => s.dishes).find((d) => d.name === 'Banana bread')!.allergens).toContain('tree-nuts');
    expect((await publicMenu(menu.slug, 1))!.isLive).toBe(false);
    expect(await code(publishMenu(actor, menu.id))).toBe('NOTHING_TO_PUBLISH');

    const structure = (await getMenu(actor, menu.id))!;
    await saveMenu(actor, menu.id, { title: structure.title, subtitle: structure.subtitle, slug: structure.slug, sections: structure.sections.map((s) => ({ title: s.title, dishes: s.dishes })) });
    expect((await reviewMenu(actor, menu.id))!.identical).toBe(true);
  });

  it('two publishes at the same moment produce consecutive versions, never a duplicate', async () => {
    const actor = await newCafe();
    const [menu] = await listMenus(actor);
    const results = await Promise.allSettled([publishMenu(actor, menu.id), publishMenu(actor, menu.id)]);
    expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    const versions = await db.select({ n: menuVersions.versionNo }).from(menuVersions).where(eq(menuVersions.menuId, menu.id));
    expect(versions.map((v) => v.n).sort()).toEqual([1, 2]);
  });
});

describe('ADR 003 · exact money and units', () => {
  it('costs the example latte to the cent after the milk price rise and reports impact', async () => {
    const actor = await newCafe();
    const catalog = await loadCatalog(db, actor.cafeId);
    const book = costBook(catalog);
    const latte = catalog.recipes.find((r) => r.name === 'Latte')!;
    expect(recipeCost(book.recipes.get(latte.id)!, book).total.toFixed(4)).toBe('1.0020');
    const milk = catalog.ingredients.find((i) => i.name === 'Whole milk')!;
    const saved = await saveIngredient(actor, milk.id, { name: 'Whole milk', category: 'Dairy', packSize: '1', packUnit: 'l', packPrice: '2.60', density: '1.03', allergens: ['milk'] });
    expect(saved.affected).toBe(6); // flat white, latte, cappuccino, vanilla latte, chai latte, hot chocolate
  });

  it('refuses mass↔volume without a density with a clear message', async () => {
    const actor = await newCafe();
    const catalog = await loadCatalog(db, actor.cafeId);
    const flour = catalog.ingredients.find((i) => i.name === 'Plain flour')!;
    const error = await saveRecipe(actor, null, { name: 'Flour test', kind: 'dish', description: '', sellPrice: '3', mayContain: [], lines: [{ ingredientId: flour.id, quantity: '100', unit: 'ml' }] }).catch((e) => e);
    expect(error).toBeInstanceOf(DomainError);
    expect(error.fields['lines.0']).toMatch(/without a density/);
    const [row] = await db.select().from(recipes).where(and(eq(recipes.cafeId, actor.cafeId), eq(recipes.name, 'Flour test')));
    expect(row).toBeUndefined();
    expect(await dbError(db.update(ingredients).set({ packSize: '0' }).where(eq(ingredients.id, flour.id)))).not.toBe('no error');
  });
});

describe('accounts', () => {
  it('throttles repeated failed sign-ins', async () => {
    const actor = await newCafe(false);
    for (let i = 0; i < 5; i++) expect(await code(signIn({ email: actor.email, password: 'wrong-password' }, '203.0.113.9'))).toBe('INVALID_LOGIN');
    expect(await code(signIn({ email: actor.email, password: 'correct horse battery' }, '203.0.113.9'))).toBe('THROTTLED');
    expect(await code(signIn({ email: actor.email.toUpperCase(), password: 'correct horse battery' }, '198.51.100.4'))).toBe('ok');
  });
});
