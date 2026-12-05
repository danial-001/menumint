import { randomBytes } from 'node:crypto';
import { eq } from 'drizzle-orm';
import type { AllergenId } from '@/domain/allergens';
import { dec } from '@/domain/decimal';
import { baseOf, toBase, type Unit } from '@/domain/units';
import { slugify } from '@/domain/validation';
import type { Tx } from '@/server/db/client';
import { cafes, ingredients, menuItems, menuSections, menus, menuVersions, priceChanges, recipeLines, recipes } from '@/server/db/schema';

type I = [name: string, category: string, size: string, unit: Unit, price: string, allergens: AllergenId[], density?: string];
const INGREDIENTS: I[] = [
  ['Beef mince (20% fat)', 'Meat', '1', 'kg', '12.00', []],
  ['Chicken thighs', 'Meat', '1', 'kg', '7.50', []],
  ['Smoked bacon', 'Meat', '500', 'g', '6.50', []],
  ['Plant-based patty', 'Meat alternatives', '20', 'pc', '22.00', ['soya']],
  ['Brioche buns', 'Bakery', '12', 'pc', '6.00', ['gluten', 'eggs', 'milk', 'sesame']],
  ['Cheddar slices', 'Dairy', '24', 'pc', '7.20', ['milk']],
  ['Butter', 'Dairy', '250', 'g', '2.60', ['milk']],
  ['Whole milk', 'Dairy', '1', 'l', '1.20', ['milk'], '1.03'],
  ['Buttermilk', 'Dairy', '1', 'l', '1.60', ['milk'], '1.03'],
  ['Vanilla ice cream', 'Dairy', '4', 'l', '14.00', ['milk']],
  ['Free-range eggs', 'Dairy', '12', 'pc', '4.20', ['eggs']],
  ['Mayonnaise', 'Sauces', '1', 'kg', '4.50', ['eggs', 'mustard']],
  ['Ketchup', 'Sauces', '1', 'kg', '3.20', []],
  ['Yellow mustard', 'Sauces', '500', 'g', '2.40', ['mustard']],
  ['Dill pickles', 'Sauces', '1', 'kg', '4.00', []],
  ['Peanut butter', 'Pantry', '1', 'kg', '5.50', ['peanuts']],
  ['Iceberg lettuce', 'Produce', '1', 'pc', '1.20', []],
  ['Tomatoes', 'Produce', '1', 'kg', '3.20', []],
  ['Red onions', 'Produce', '1', 'kg', '1.40', []],
  ['White onions', 'Produce', '1', 'kg', '1.20', []],
  ['Potatoes', 'Produce', '10', 'kg', '9.00', []],
  ['Sweet potatoes', 'Produce', '1', 'kg', '2.20', []],
  ['White cabbage', 'Produce', '1', 'pc', '1.30', []],
  ['Carrots', 'Produce', '1', 'kg', '1.00', []],
  ['Lemons', 'Produce', '5', 'pc', '1.50', []],
  ['Plain flour', 'Baking', '1.5', 'kg', '1.95', ['gluten']],
  ['Panko breadcrumbs', 'Baking', '1', 'kg', '4.80', ['gluten']],
  ['Dark chocolate', 'Baking', '1', 'kg', '11.00', ['milk', 'soya']],
  ['Caster sugar', 'Baking', '1', 'kg', '1.60', []],
  ['Walnuts', 'Baking', '500', 'g', '6.00', ['tree-nuts']],
  ['Frying oil', 'Pantry', '10', 'l', '22.00', [], '0.92'],
  ['Cola (can)', 'Drinks', '24', 'pc', '12.00', []],
  ['Takeaway box', 'Packaging', '50', 'pc', '9.00', []],
  ['Paper cup + lid', 'Packaging', '50', 'pc', '4.50', []],
];

type L = [source: string, quantity: string, unit: Unit];
type R = { name: string; kind: 'dish' | 'prep'; description?: string; price?: string; yieldQ?: string; yieldU?: Unit; may?: AllergenId[]; lines: L[] };
const PREPS: R[] = [
  { name: 'House burger sauce', kind: 'prep', yieldQ: '950', yieldU: 'g', lines: [['Mayonnaise', '500', 'g'], ['Ketchup', '200', 'g'], ['Yellow mustard', '100', 'g'], ['Dill pickles', '150', 'g']] },
  { name: 'Buttermilk fried chicken', kind: 'prep', yieldQ: '8', yieldU: 'pc', lines: [['Chicken thighs', '1', 'kg'], ['Buttermilk', '300', 'ml'], ['Plain flour', '200', 'g'], ['Panko breadcrumbs', '150', 'g'], ['Frying oil', '200', 'ml']] },
  { name: 'Coleslaw', kind: 'prep', yieldQ: '1.5', yieldU: 'kg', lines: [['White cabbage', '1', 'pc'], ['Carrots', '300', 'g'], ['Mayonnaise', '250', 'g']] },
  { name: 'Brownie tray', kind: 'prep', yieldQ: '16', yieldU: 'pc', lines: [['Dark chocolate', '300', 'g'], ['Butter', '250', 'g'], ['Caster sugar', '300', 'g'], ['Free-range eggs', '4', 'pc'], ['Plain flour', '120', 'g']] },
];
const DISHES: R[] = [
  { name: 'Classic beef burger', kind: 'dish', description: 'Beef patty, cheddar, lettuce, tomato, house sauce', price: '10.50', lines: [['Brioche buns', '1', 'pc'], ['Beef mince (20% fat)', '150', 'g'], ['Cheddar slices', '1', 'pc'], ['Iceberg lettuce', '0.05', 'pc'], ['Tomatoes', '30', 'g'], ['Red onions', '15', 'g'], ['House burger sauce', '25', 'g'], ['Butter', '5', 'g'], ['Takeaway box', '1', 'pc']] },
  { name: 'Double smash burger', kind: 'dish', description: 'Two smashed patties, double cheddar, pickles, onions', price: '13.00', lines: [['Brioche buns', '1', 'pc'], ['Beef mince (20% fat)', '180', 'g'], ['Cheddar slices', '2', 'pc'], ['Dill pickles', '15', 'g'], ['White onions', '15', 'g'], ['House burger sauce', '25', 'g'], ['Butter', '5', 'g'], ['Takeaway box', '1', 'pc']] },
  { name: 'Bacon cheeseburger', kind: 'dish', description: 'Beef patty, crispy smoked bacon, double cheddar', price: '14.00', lines: [['Brioche buns', '1', 'pc'], ['Beef mince (20% fat)', '150', 'g'], ['Smoked bacon', '40', 'g'], ['Cheddar slices', '2', 'pc'], ['Iceberg lettuce', '0.05', 'pc'], ['Tomatoes', '30', 'g'], ['House burger sauce', '25', 'g'], ['Butter', '5', 'g'], ['Takeaway box', '1', 'pc']] },
  { name: 'Crispy chicken burger', kind: 'dish', description: 'Buttermilk fried chicken, slaw, pickles, mayo', price: '12.00', lines: [['Brioche buns', '1', 'pc'], ['Buttermilk fried chicken', '1', 'pc'], ['Coleslaw', '40', 'g'], ['Mayonnaise', '15', 'g'], ['Dill pickles', '10', 'g'], ['Takeaway box', '1', 'pc']] },
  { name: 'Plant-based burger', kind: 'dish', description: 'Plant-based patty, lettuce, tomato, house sauce', price: '11.00', lines: [['Brioche buns', '1', 'pc'], ['Plant-based patty', '1', 'pc'], ['Iceberg lettuce', '0.05', 'pc'], ['Tomatoes', '30', 'g'], ['House burger sauce', '25', 'g'], ['Takeaway box', '1', 'pc']] },
  { name: 'Kids’ cheeseburger & fries', kind: 'dish', description: 'Small beef patty, cheddar, ketchup, a handful of fries', price: '6.00', lines: [['Brioche buns', '1', 'pc'], ['Beef mince (20% fat)', '90', 'g'], ['Cheddar slices', '1', 'pc'], ['Ketchup', '15', 'g'], ['Potatoes', '120', 'g'], ['Frying oil', '15', 'ml'], ['Takeaway box', '1', 'pc']] },
  { name: 'Skin-on fries', kind: 'dish', description: 'Hand-cut, sea salt', price: '4.00', lines: [['Potatoes', '250', 'g'], ['Frying oil', '30', 'ml'], ['Paper cup + lid', '1', 'pc']] },
  { name: 'Sweet potato fries', kind: 'dish', description: 'With smoked paprika', price: '5.00', lines: [['Sweet potatoes', '250', 'g'], ['Frying oil', '30', 'ml'], ['Paper cup + lid', '1', 'pc']] },
  { name: 'Onion rings', kind: 'dish', description: 'Beer-battered, panko crumb', price: '5.50', lines: [['White onions', '150', 'g'], ['Plain flour', '40', 'g'], ['Panko breadcrumbs', '40', 'g'], ['Free-range eggs', '1', 'pc'], ['Frying oil', '40', 'ml'], ['Paper cup + lid', '1', 'pc']] },
  { name: 'Coleslaw side', kind: 'dish', description: 'Crunchy cabbage and carrot', price: '3.00', lines: [['Coleslaw', '120', 'g'], ['Paper cup + lid', '1', 'pc']] },
  { name: 'Vanilla milkshake', kind: 'dish', description: 'Thick, made with real ice cream', price: '6.00', lines: [['Vanilla ice cream', '200', 'ml'], ['Whole milk', '150', 'ml'], ['Paper cup + lid', '1', 'pc']] },
  { name: 'Peanut butter shake', kind: 'dish', description: 'Vanilla ice cream, peanut butter', price: '6.50', lines: [['Vanilla ice cream', '200', 'ml'], ['Whole milk', '150', 'ml'], ['Peanut butter', '30', 'g'], ['Paper cup + lid', '1', 'pc']] },
  { name: 'Fresh lemonade', kind: 'dish', description: 'Squeezed to order', price: '4.00', lines: [['Lemons', '1.5', 'pc'], ['Caster sugar', '25', 'g'], ['Paper cup + lid', '1', 'pc']] },
  { name: 'Cola', kind: 'dish', description: 'Ice-cold can', price: '2.50', lines: [['Cola (can)', '1', 'pc']] },
  { name: 'Chocolate brownie', kind: 'dish', description: 'Warm, fudgy, dark chocolate', price: '4.50', may: ['peanuts'], lines: [['Brownie tray', '1', 'pc']] },
];
const SECTIONS: [string, string[]][] = [
  ['Burgers', ['Classic beef burger', 'Double smash burger', 'Bacon cheeseburger', 'Crispy chicken burger', 'Plant-based burger', 'Kids’ cheeseburger & fries']],
  ['Sides', ['Skin-on fries', 'Sweet potato fries', 'Onion rings', 'Coleslaw side']],
  ['Shakes & drinks', ['Vanilla milkshake', 'Peanut butter shake', 'Fresh lemonade', 'Cola']],
  ['Dessert', ['Chocolate brownie']],
];

/**
 * Example burger restaurant: publishes "All-day menu" as version 1 (a week ago), then a supplier
 * raises beef mince by 17% (four burgers slip below the 70% target) and two draft edits wait for
 * review: walnuts added to the brownie (an allergen change) and lemonade repriced.
 */
export async function seedExampleCafe(tx: Tx, cafeId: string, userId: string) {
  const [cafe] = await tx.select({ name: cafes.name }).from(cafes).where(eq(cafes.id, cafeId));
  // A burger place targets ~70% gross profit; the example's prices are in US dollars.
  await tx.update(cafes).set({ currency: 'USD', healthyFrom: '70', thinFrom: '60' }).where(eq(cafes.id, cafeId));
  const ids = new Map<string, { id: string; kind: 'ingredient' | 'prep' }>();
  const rows = await tx.insert(ingredients).values(INGREDIENTS.map(([name, category, size, unit, price, allergens, density]) => ({
    cafeId, name, category, baseUnit: baseOf(unit), packUnit: unit, packSize: toBase(size, unit, baseOf(unit)).toFixed(4),
    packPrice: dec(price).toFixed(4), allergens, density: density ?? null,
  }))).returning({ id: ingredients.id, name: ingredients.name });
  for (const r of rows) ids.set(r.name, { id: r.id, kind: 'ingredient' });

  for (const recipe of [...PREPS, ...DISHES]) {
    const [row] = await tx.insert(recipes).values({
      cafeId, name: recipe.name, kind: recipe.kind, description: recipe.description ?? '', sellPrice: recipe.price ?? null,
      yieldQuantity: recipe.yieldQ ?? null, yieldUnit: recipe.yieldU ?? null, mayContain: recipe.may ?? [],
    }).returning({ id: recipes.id });
    ids.set(recipe.name, { id: row.id, kind: 'prep' });
    await tx.insert(recipeLines).values(recipe.lines.map(([source, quantity, unit], position) => {
      const ref = ids.get(source)!;
      return { recipeId: row.id, position, quantity, unit, ingredientId: ref.kind === 'ingredient' ? ref.id : null, prepId: ref.kind === 'prep' ? ref.id : null };
    }));
  }

  const slug = `${slugify(cafe.name).slice(0, 40)}-menu-${randomBytes(3).toString('hex')}`;
  const [menu] = await tx.insert(menus).values({ cafeId, title: 'All-day menu', subtitle: 'Served 11 am – 10 pm · Ask us about gluten-free buns', slug }).returning({ id: menus.id });
  for (const [position, [title, dishes]] of SECTIONS.entries()) {
    const [section] = await tx.insert(menuSections).values({ menuId: menu.id, title, position }).returning({ id: menuSections.id });
    await tx.insert(menuItems).values(dishes.map((name, i) => ({ sectionId: section.id, recipeId: ids.get(name)!.id, position: i })));
  }

  const { buildSnapshot, sha256 } = await import('./menus');
  const snapshot = (await buildSnapshot(tx, cafeId, menu.id))!;
  const [version] = await tx.insert(menuVersions).values({
    menuId: menu.id, versionNo: 1, snapshot, sha256: sha256(snapshot), publishedBy: userId,
    publishedAt: new Date(Date.now() - 6 * 86400_000),
  }).returning({ id: menuVersions.id });
  await tx.update(menus).set({ liveVersionId: version.id }).where(eq(menus.id, menu.id));

  // Draft edits after publishing.
  const tray = ids.get('Brownie tray')!.id;
  await tx.insert(recipeLines).values({ recipeId: tray, position: 5, ingredientId: ids.get('Walnuts')!.id, quantity: '100', unit: 'g' });
  await tx.update(recipes).set({ sellPrice: '4.50' }).where(eq(recipes.id, ids.get('Fresh lemonade')!.id));
  const beef = ids.get('Beef mince (20% fat)')!.id;
  await tx.update(ingredients).set({ packPrice: '14.0000' }).where(eq(ingredients.id, beef));
  await tx.insert(priceChanges).values({ cafeId, ingredientId: beef, oldPrice: '12.0000', newPrice: '14.0000', oldPackSize: '1000.0000', newPackSize: '1000.0000', changedAt: new Date(Date.now() - 2 * 86400_000) });
  return { menuId: menu.id, slug };
}
