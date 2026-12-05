import { createHash, randomBytes } from 'node:crypto';
import { and, asc, count, desc, eq, inArray, sql } from 'drizzle-orm';
import { toPrice } from '@/domain/money';
import { diffMenus } from '@/domain/diff';
import { DomainError } from '@/domain/errors';
import { canonicalJson, type MenuSnapshot } from '@/domain/snapshot';
import { menuInput, parse } from '@/domain/validation';
import { db, type Db, type Tx } from '@/server/db/client';
import { pgCode } from '@/server/db/errors';
import { cafes, menuItems, menuSections, menus, menuVersions, recipes } from '@/server/db/schema';
import { allergensFor } from '@/server/queries/allergens';
import type { Actor } from './auth';
import { LIMITS } from './ingredients';

export async function listMenus(actor: Actor) {
  return db
    .select({
      id: menus.id, title: menus.title, subtitle: menus.subtitle, slug: menus.slug, updatedAt: menus.updatedAt,
      liveVersion: menuVersions.versionNo, publishedAt: menuVersions.publishedAt,
    })
    .from(menus).leftJoin(menuVersions, eq(menuVersions.id, menus.liveVersionId))
    .where(eq(menus.cafeId, actor.cafeId)).orderBy(asc(menus.title));
}

export async function getMenu(actor: Actor, id: string) {
  const [menu] = await db.select().from(menus).where(and(eq(menus.id, id), eq(menus.cafeId, actor.cafeId)));
  if (!menu) return null;
  const sections = await db.select().from(menuSections).where(eq(menuSections.menuId, id)).orderBy(asc(menuSections.position));
  const items = sections.length
    ? await db.select().from(menuItems).where(inArray(menuItems.sectionId, sections.map((s) => s.id))).orderBy(asc(menuItems.position))
    : [];
  return {
    ...menu,
    sections: sections.map((s) => ({ id: s.id, title: s.title, dishes: items.filter((i) => i.sectionId === s.id).map((i) => i.recipeId) })),
  };
}

/** Web addresses are global. A suggested one gets a short suffix if another café already uses it. */
export async function createMenu(actor: Actor, input: unknown, { suggestedSlug = false } = {}) {
  const data = parse(menuInput, input);
  const [{ n }] = await db.select({ n: count() }).from(menus).where(eq(menus.cafeId, actor.cafeId));
  if (n >= LIMITS.menus) throw new DomainError('LIMIT');
  let slug = data.slug;
  if (suggestedSlug) {
    for (let i = 0; i < 5 && (await slugTaken(slug)); i++) slug = `${data.slug.slice(0, 54)}-${randomBytes(2).toString('hex')}`;
  }
  return db.transaction(async (tx) => {
    try {
      const [menu] = await tx.insert(menus).values({ cafeId: actor.cafeId, title: data.title, subtitle: data.subtitle, slug }).returning({ id: menus.id });
      await writeStructure(tx, menu.id, data.sections);
      return menu.id;
    } catch (error) {
      if (pgCode(error) === '23505') throw new DomainError('DUPLICATE_SLUG', { slug: 'That web address is taken' });
      throw error;
    }
  });
}

export async function saveMenu(actor: Actor, id: string, input: unknown) {
  const data = parse(menuInput, input);
  return db.transaction(async (tx) => {
    const [menu] = await tx.select({ id: menus.id }).from(menus).where(and(eq(menus.id, id), eq(menus.cafeId, actor.cafeId))).for('update');
    if (!menu) throw new DomainError('NOT_FOUND');
    try {
      await tx.update(menus).set({ title: data.title, subtitle: data.subtitle, slug: data.slug, updatedAt: new Date() }).where(eq(menus.id, id));
    } catch (error) {
      if (pgCode(error) === '23505') throw new DomainError('DUPLICATE_SLUG', { slug: 'That web address is taken' });
      throw error;
    }
    await tx.delete(menuSections).where(eq(menuSections.menuId, id));
    await writeStructure(tx, id, data.sections);
  });
}

async function writeStructure(tx: Tx, menuId: string, sections: { title: string; dishes: string[] }[]) {
  for (const [position, section] of sections.entries()) {
    const [row] = await tx.insert(menuSections).values({ menuId, title: section.title, position }).returning({ id: menuSections.id });
    const unique = [...new Set(section.dishes)];
    if (unique.length) {
      try {
        await tx.insert(menuItems).values(unique.map((recipeId, i) => ({ sectionId: row.id, recipeId, position: i })));
      } catch (error) {
        if (pgCode(error) === '23514' || pgCode(error) === '23503') throw new DomainError('INVALID_INPUT', { sections: 'Only your own dishes can go on a menu' });
        throw error;
      }
    }
  }
}

export async function deleteMenu(actor: Actor, id: string) {
  const [menu] = await db.select({ id: menus.id }).from(menus).where(and(eq(menus.id, id), eq(menus.cafeId, actor.cafeId)));
  if (!menu) throw new DomainError('NOT_FOUND');
  const [{ n }] = await db.select({ n: count() }).from(menuVersions).where(eq(menuVersions.menuId, id));
  if (n > 0) throw new DomainError('PUBLISHED_MENU');
  await db.delete(menus).where(eq(menus.id, id));
}

/** Build the snapshot guests would see if this menu were published now (ADR 002). */
export async function buildSnapshot(conn: Db | Tx, cafeId: string, menuId: string): Promise<MenuSnapshot | null> {
  const [menu] = await conn
    .select({ title: menus.title, subtitle: menus.subtitle, slug: menus.slug, cafeName: cafes.name, currency: cafes.currency })
    .from(menus).innerJoin(cafes, eq(cafes.id, menus.cafeId)).where(and(eq(menus.id, menuId), eq(menus.cafeId, cafeId)));
  if (!menu) return null;
  const sections = await conn.select().from(menuSections).where(eq(menuSections.menuId, menuId)).orderBy(asc(menuSections.position));
  const items = sections.length
    ? await conn.select({ sectionId: menuItems.sectionId, recipeId: menuItems.recipeId, name: recipes.name, description: recipes.description, sellPrice: recipes.sellPrice, mayContain: recipes.mayContain })
      .from(menuItems).innerJoin(recipes, eq(recipes.id, menuItems.recipeId))
      .where(inArray(menuItems.sectionId, sections.map((s) => s.id))).orderBy(asc(menuItems.position))
    : [];
  const allergens = await allergensFor(conn, cafeId, [...new Set(items.map((i) => i.recipeId))]);
  return {
    schema: 1,
    cafe: { name: menu.cafeName },
    menu: { title: menu.title, subtitle: menu.subtitle, slug: menu.slug },
    currency: menu.currency,
    sections: sections.map((s) => ({
      id: s.id,
      title: s.title,
      dishes: items.filter((i) => i.sectionId === s.id).map((i) => ({
        recipeId: i.recipeId, name: i.name, description: i.description, price: toPrice(i.sellPrice ?? '0'),
        allergens: allergens.get(i.recipeId) ?? [], mayContain: [...i.mayContain],
      })),
    })),
  };
}

/** Section ids are regenerated on every structure save; ignore them when comparing. */
const comparable = (s: MenuSnapshot) => ({ ...s, sections: s.sections.map((x) => ({ ...x, id: '' })) });

export async function liveSnapshot(conn: Db | Tx, menuId: string) {
  const [row] = await conn.select({ snapshot: menuVersions.snapshot, versionNo: menuVersions.versionNo, publishedAt: menuVersions.publishedAt, sha256: menuVersions.sha256 })
    .from(menus).innerJoin(menuVersions, eq(menuVersions.id, menus.liveVersionId)).where(eq(menus.id, menuId));
  return row ? { ...row, snapshot: row.snapshot as MenuSnapshot } : null;
}

export async function reviewMenu(actor: Actor, menuId: string) {
  const draft = await buildSnapshot(db, actor.cafeId, menuId);
  if (!draft) return null;
  const live = await liveSnapshot(db, menuId);
  const changes = diffMenus(live?.snapshot ?? null, draft);
  const identical = live ? canonicalJson(comparable(live.snapshot)) === canonicalJson(comparable(draft)) : false;
  return { draft, live, changes, identical };
}

export const sha256 = (snapshot: MenuSnapshot) => createHash('sha256').update(canonicalJson(snapshot)).digest('hex');

export async function publishMenu(actor: Actor, menuId: string) {
  return db.transaction(async (tx) => {
    const [menu] = await tx.select({ id: menus.id }).from(menus).where(and(eq(menus.id, menuId), eq(menus.cafeId, actor.cafeId))).for('update');
    if (!menu) throw new DomainError('NOT_FOUND');
    const draft = (await buildSnapshot(tx, actor.cafeId, menuId))!;
    if (!draft.sections.some((s) => s.dishes.length)) throw new DomainError('EMPTY_MENU');
    const live = await liveSnapshot(tx, menuId);
    if (live && canonicalJson(comparable(live.snapshot)) === canonicalJson(comparable(draft))) throw new DomainError('NOTHING_TO_PUBLISH');
    const [{ next, n }] = await tx.select({ next: sql<number>`coalesce(max(${menuVersions.versionNo}), 0) + 1`, n: count() }).from(menuVersions).where(eq(menuVersions.menuId, menuId));
    if (n >= LIMITS.versions) throw new DomainError('LIMIT');
    const [version] = await tx.insert(menuVersions).values({
      menuId, versionNo: Number(next), snapshot: draft, sha256: sha256(draft), publishedBy: actor.userId,
    }).returning({ id: menuVersions.id, versionNo: menuVersions.versionNo });
    await tx.update(menus).set({ liveVersionId: version.id }).where(eq(menus.id, menuId));
    return { ...version, slug: draft.menu.slug };
  });
}

export async function listVersions(actor: Actor, menuId: string) {
  return db.select({ versionNo: menuVersions.versionNo, publishedAt: menuVersions.publishedAt, sha256: menuVersions.sha256, id: menuVersions.id })
    .from(menuVersions).innerJoin(menus, eq(menus.id, menuVersions.menuId))
    .where(and(eq(menuVersions.menuId, menuId), eq(menus.cafeId, actor.cafeId))).orderBy(desc(menuVersions.versionNo));
}

/** Public reads: only published snapshots, never drafts. */
export async function publicMenu(slug: string, versionNo?: number) {
  const query = db.select({ snapshot: menuVersions.snapshot, versionNo: menuVersions.versionNo, publishedAt: menuVersions.publishedAt, sha256: menuVersions.sha256, liveVersionId: menus.liveVersionId, id: menuVersions.id })
    .from(menus).innerJoin(menuVersions, versionNo == null ? eq(menuVersions.id, menus.liveVersionId) : eq(menuVersions.menuId, menus.id));
  const [row] = await query.where(versionNo == null ? eq(menus.slug, slug) : and(eq(menus.slug, slug), eq(menuVersions.versionNo, versionNo)));
  return row ? { snapshot: row.snapshot as MenuSnapshot, versionNo: row.versionNo, publishedAt: row.publishedAt, sha256: row.sha256, isLive: row.id === row.liveVersionId } : null;
}

export async function slugTaken(slug: string, exceptMenuId?: string) {
  const [row] = await db.select({ id: menus.id }).from(menus).where(eq(menus.slug, slug));
  return Boolean(row && row.id !== exceptMenuId);
}
