import { sql } from 'drizzle-orm';
import {
  check, index, integer, jsonb, numeric, pgEnum, pgTable, text, timestamp, uniqueIndex, uuid, type AnyPgColumn,
} from 'drizzle-orm/pg-core';
import { ALLERGEN_IDS } from '@/domain/allergens';

export const allergen = pgEnum('allergen', ALLERGEN_IDS);
export const baseUnit = pgEnum('base_unit', ['g', 'ml', 'pc']);
export const unit = pgEnum('unit', ['g', 'kg', 'ml', 'l', 'pc']);
export const recipeKind = pgEnum('recipe_kind', ['dish', 'prep']);
export const currency = pgEnum('currency', ['USD', 'GBP', 'EUR', 'PKR']);

const id = () => uuid('id').primaryKey().defaultRandom();
const created = () => timestamp('created_at', { withTimezone: true }).notNull().defaultNow();
const updated = () => timestamp('updated_at', { withTimezone: true }).notNull().defaultNow();

export const users = pgTable('users', {
  id: id(),
  email: text('email').notNull(),
  name: text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  createdAt: created(),
}, (t) => [uniqueIndex('users_email_key').on(sql`lower(${t.email})`)]);

export const cafes = pgTable('cafes', {
  id: id(),
  ownerId: uuid('owner_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  currency: currency('currency').notNull().default('USD'),
  healthyFrom: numeric('healthy_from', { precision: 5, scale: 2 }).notNull().default('65'),
  thinFrom: numeric('thin_from', { precision: 5, scale: 2 }).notNull().default('50'),
  createdAt: created(),
}, (t) => [
  uniqueIndex('cafes_owner_key').on(t.ownerId),
  check('cafes_thresholds', sql`${t.thinFrom} >= 0 AND ${t.thinFrom} < ${t.healthyFrom} AND ${t.healthyFrom} <= 100`),
]);

export const ingredients = pgTable('ingredients', {
  id: id(),
  cafeId: uuid('cafe_id').notNull().references(() => cafes.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  category: text('category').notNull().default('Other'),
  baseUnit: baseUnit('base_unit').notNull(),
  packSize: numeric('pack_size', { precision: 14, scale: 4 }).notNull(),
  packUnit: unit('pack_unit').notNull(),
  packPrice: numeric('pack_price', { precision: 12, scale: 4 }).notNull(),
  density: numeric('density', { precision: 10, scale: 4 }),
  allergens: allergen('allergens').array().notNull().default(sql`'{}'::allergen[]`),
  updatedAt: updated(),
}, (t) => [
  uniqueIndex('ingredients_cafe_name_key').on(t.cafeId, sql`lower(${t.name})`),
  check('ingredients_pack_size_positive', sql`${t.packSize} > 0`),
  check('ingredients_pack_price_nonnegative', sql`${t.packPrice} >= 0`),
  check('ingredients_density_positive', sql`${t.density} IS NULL OR ${t.density} > 0`),
]);

export const recipes = pgTable('recipes', {
  id: id(),
  cafeId: uuid('cafe_id').notNull().references(() => cafes.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  kind: recipeKind('kind').notNull(),
  description: text('description').notNull().default(''),
  sellPrice: numeric('sell_price', { precision: 10, scale: 2 }),
  yieldQuantity: numeric('yield_quantity', { precision: 14, scale: 4 }),
  yieldUnit: unit('yield_unit'),
  mayContain: allergen('may_contain').array().notNull().default(sql`'{}'::allergen[]`),
  updatedAt: updated(),
}, (t) => [
  uniqueIndex('recipes_cafe_name_key').on(t.cafeId, sql`lower(${t.name})`),
  check('recipes_kind_fields', sql`(${t.kind} = 'dish' AND ${t.sellPrice} IS NOT NULL AND ${t.sellPrice} > 0)
    OR (${t.kind} = 'prep' AND ${t.yieldQuantity} > 0 AND ${t.yieldUnit} IS NOT NULL)`),
]);

export const recipeLines = pgTable('recipe_lines', {
  id: id(),
  recipeId: uuid('recipe_id').notNull().references(() => recipes.id, { onDelete: 'cascade' }),
  position: integer('position').notNull(),
  ingredientId: uuid('ingredient_id').references(() => ingredients.id, { onDelete: 'restrict' }),
  prepId: uuid('prep_id').references((): AnyPgColumn => recipes.id, { onDelete: 'restrict' }),
  quantity: numeric('quantity', { precision: 14, scale: 4 }).notNull(),
  unit: unit('unit').notNull(),
}, (t) => [
  index('recipe_lines_recipe_idx').on(t.recipeId, t.position),
  index('recipe_lines_ingredient_idx').on(t.ingredientId),
  index('recipe_lines_prep_idx').on(t.prepId),
  check('recipe_lines_one_source', sql`num_nonnulls(${t.ingredientId}, ${t.prepId}) = 1`),
  check('recipe_lines_not_self', sql`${t.prepId} IS NULL OR ${t.prepId} <> ${t.recipeId}`),
  check('recipe_lines_quantity_positive', sql`${t.quantity} > 0`),
]);

export const menus = pgTable('menus', {
  id: id(),
  cafeId: uuid('cafe_id').notNull().references(() => cafes.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  subtitle: text('subtitle').notNull().default(''),
  slug: text('slug').notNull(),
  liveVersionId: uuid('live_version_id').references((): AnyPgColumn => menuVersions.id, { onDelete: 'set null' }),
  updatedAt: updated(),
}, (t) => [
  uniqueIndex('menus_slug_key').on(t.slug),
  check('menus_slug_format', sql`${t.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(${t.slug}) BETWEEN 3 AND 60`),
]);

export const menuSections = pgTable('menu_sections', {
  id: id(),
  menuId: uuid('menu_id').notNull().references(() => menus.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  position: integer('position').notNull(),
}, (t) => [index('menu_sections_menu_idx').on(t.menuId, t.position)]);

export const menuItems = pgTable('menu_items', {
  id: id(),
  sectionId: uuid('section_id').notNull().references(() => menuSections.id, { onDelete: 'cascade' }),
  recipeId: uuid('recipe_id').notNull().references(() => recipes.id, { onDelete: 'restrict' }),
  position: integer('position').notNull(),
}, (t) => [index('menu_items_section_idx').on(t.sectionId, t.position), index('menu_items_recipe_idx').on(t.recipeId)]);

/** ADR 002: rows here can never be updated, and deleted only by the café purge path. */
export const menuVersions = pgTable('menu_versions', {
  id: id(),
  menuId: uuid('menu_id').notNull().references((): AnyPgColumn => menus.id, { onDelete: 'cascade' }),
  versionNo: integer('version_no').notNull(),
  snapshot: jsonb('snapshot').notNull(),
  sha256: text('sha256').notNull(),
  publishedAt: timestamp('published_at', { withTimezone: true }).notNull().defaultNow(),
  publishedBy: uuid('published_by').notNull(),
}, (t) => [
  uniqueIndex('menu_versions_menu_version_key').on(t.menuId, t.versionNo),
  check('menu_versions_sha256_format', sql`${t.sha256} ~ '^[0-9a-f]{64}$'`),
]);

export const priceChanges = pgTable('price_changes', {
  id: id(),
  cafeId: uuid('cafe_id').notNull().references(() => cafes.id, { onDelete: 'cascade' }),
  ingredientId: uuid('ingredient_id').notNull().references(() => ingredients.id, { onDelete: 'cascade' }),
  oldPrice: numeric('old_price', { precision: 12, scale: 4 }).notNull(),
  newPrice: numeric('new_price', { precision: 12, scale: 4 }).notNull(),
  oldPackSize: numeric('old_pack_size', { precision: 14, scale: 4 }).notNull(),
  newPackSize: numeric('new_pack_size', { precision: 14, scale: 4 }).notNull(),
  changedAt: timestamp('changed_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('price_changes_cafe_idx').on(t.cafeId, t.changedAt)]);

export const loginAttempts = pgTable('login_attempts', {
  key: text('key').primaryKey(),
  failures: integer('failures').notNull().default(0),
  windowStart: timestamp('window_start', { withTimezone: true }).notNull().defaultNow(),
});
