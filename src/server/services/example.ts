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
  ['Espresso beans', 'Coffee & tea', '1', 'kg', '24.00', []],
  ['Whole milk', 'Dairy', '1', 'l', '2.00', ['milk'], '1.03'],
  ['Oat milk', 'Dairy alternatives', '1', 'l', '2.80', ['gluten'], '1.03'],
  ['Chai concentrate', 'Coffee & tea', '1', 'l', '9.50', []],
  ['Cocoa powder', 'Baking', '500', 'g', '6.20', []],
  ['Caster sugar', 'Baking', '1', 'kg', '1.60', []],
  ['Vanilla extract', 'Baking', '100', 'ml', '7.90', []],
  ['Plain flour', 'Baking', '1.5', 'kg', '1.95', ['gluten']],
  ['Butter', 'Dairy', '250', 'g', '2.60', ['milk']],
  ['Free-range eggs', 'Dairy', '12', 'pc', '4.20', ['eggs']],
  ['Bananas', 'Produce', '1', 'kg', '1.40', []],
  ['Walnuts', 'Nuts & seeds', '500', 'g', '6.00', ['tree-nuts']],
  ['Sourdough loaf', 'Bakery', '800', 'g', '4.50', ['gluten']],
  ['Croissant dough', 'Bakery', '20', 'pc', '11.00', ['gluten', 'milk', 'eggs']],
  ['Basil', 'Produce', '100', 'g', '2.50', []],
  ['Pine nuts', 'Nuts & seeds', '200', 'g', '7.80', ['tree-nuts']],
  ['Parmesan', 'Dairy', '200', 'g', '4.40', ['milk']],
  ['Olive oil', 'Pantry', '1', 'l', '9.00', [], '0.91'],
  ['Mozzarella', 'Dairy', '250', 'g', '4.60', ['milk']],
  ['Tomatoes', 'Produce', '1', 'kg', '3.20', []],
  ['Smoked salmon', 'Fish', '200', 'g', '9.80', ['fish']],
  ['Cream cheese', 'Dairy', '300', 'g', '2.70', ['milk']],
  ['Rocket', 'Produce', '100', 'g', '1.80', []],
  ['Avocado', 'Produce', '4', 'pc', '3.60', []],
  ['Sesame seeds', 'Nuts & seeds', '250', 'g', '2.40', ['sesame']],
  ['Chilli flakes', 'Pantry', '50', 'g', '1.90', []],
  ['Lemons', 'Produce', '5', 'pc', '1.50', []],
  ['Oranges', 'Produce', '12', 'pc', '6.60', []],
  ['Paper cup + lid', 'Packaging', '50', 'pc', '4.50', []],
];

type L = [source: string, quantity: string, unit: Unit];
type R = { name: string; kind: 'dish' | 'prep'; description?: string; price?: string; yieldQ?: string; yieldU?: Unit; may?: AllergenId[]; lines: L[] };
const PREPS: R[] = [
  { name: 'Vanilla syrup', kind: 'prep', yieldQ: '500', yieldU: 'ml', lines: [['Caster sugar', '400', 'g'], ['Vanilla extract', '20', 'ml']] },
  { name: 'House pesto', kind: 'prep', yieldQ: '300', yieldU: 'g', lines: [['Basil', '60', 'g'], ['Pine nuts', '40', 'g'], ['Parmesan', '40', 'g'], ['Olive oil', '150', 'ml']] },
  { name: 'Banana bread loaf', kind: 'prep', yieldQ: '10', yieldU: 'pc', lines: [['Plain flour', '250', 'g'], ['Butter', '115', 'g'], ['Free-range eggs', '2', 'pc'], ['Bananas', '400', 'g'], ['Caster sugar', '150', 'g']] },
];
const DISHES: R[] = [
  { name: 'Espresso', kind: 'dish', description: 'A double shot of our house blend', price: '2.80', lines: [['Espresso beans', '18', 'g'], ['Paper cup + lid', '1', 'pc']] },
  { name: 'Flat white', kind: 'dish', description: 'Double ristretto, velvety whole milk', price: '4.20', lines: [['Espresso beans', '18', 'g'], ['Whole milk', '150', 'ml'], ['Paper cup + lid', '1', 'pc']] },
  { name: 'Latte', kind: 'dish', description: 'Double espresso, steamed whole milk', price: '4.50', lines: [['Espresso beans', '18', 'g'], ['Whole milk', '200', 'ml'], ['Paper cup + lid', '1', 'pc']] },
  { name: 'Cappuccino', kind: 'dish', description: 'Double espresso, thick foam, cocoa dust', price: '4.30', lines: [['Espresso beans', '18', 'g'], ['Whole milk', '160', 'ml'], ['Cocoa powder', '1', 'g'], ['Paper cup + lid', '1', 'pc']] },
  { name: 'Oat latte', kind: 'dish', description: 'Double espresso, steamed oat milk', price: '4.90', lines: [['Espresso beans', '18', 'g'], ['Oat milk', '200', 'ml'], ['Paper cup + lid', '1', 'pc']] },
  { name: 'Vanilla latte', kind: 'dish', description: 'Latte with our house vanilla syrup', price: '5.10', lines: [['Espresso beans', '18', 'g'], ['Whole milk', '200', 'ml'], ['Vanilla syrup', '20', 'ml'], ['Paper cup + lid', '1', 'pc']] },
  { name: 'Chai latte', kind: 'dish', description: 'Spiced black tea, steamed milk', price: '4.60', lines: [['Chai concentrate', '60', 'ml'], ['Whole milk', '180', 'ml'], ['Paper cup + lid', '1', 'pc']] },
  { name: 'Hot chocolate', kind: 'dish', description: 'Rich cocoa, whole milk', price: '4.40', lines: [['Cocoa powder', '25', 'g'], ['Whole milk', '220', 'ml'], ['Caster sugar', '10', 'g'], ['Paper cup + lid', '1', 'pc']] },
  { name: 'Fresh orange juice', kind: 'dish', description: 'Four oranges, squeezed to order', price: '4.20', lines: [['Oranges', '4', 'pc'], ['Paper cup + lid', '1', 'pc']] },
  { name: 'Butter croissant', kind: 'dish', description: 'Baked fresh every morning', price: '3.20', may: ['tree-nuts'], lines: [['Croissant dough', '1', 'pc'], ['Butter', '10', 'g']] },
  { name: 'Banana bread', kind: 'dish', description: 'Toasted, with salted butter', price: '3.80', lines: [['Banana bread loaf', '1', 'pc'], ['Butter', '10', 'g']] },
  { name: 'Pesto mozzarella toastie', kind: 'dish', description: 'Sourdough, house pesto, mozzarella, tomato', price: '8.50', lines: [['Sourdough loaf', '160', 'g'], ['House pesto', '30', 'g'], ['Mozzarella', '60', 'g'], ['Tomatoes', '60', 'g']] },
  { name: 'Smoked salmon on sourdough', kind: 'dish', description: 'Cream cheese, rocket, lemon', price: '10.50', lines: [['Sourdough loaf', '120', 'g'], ['Smoked salmon', '60', 'g'], ['Cream cheese', '40', 'g'], ['Rocket', '10', 'g'], ['Lemons', '0.25', 'pc']] },
  { name: 'Avocado toast', kind: 'dish', description: 'Smashed avocado, chilli, toasted sesame', price: '9.20', lines: [['Sourdough loaf', '120', 'g'], ['Avocado', '1', 'pc'], ['Chilli flakes', '1', 'g'], ['Sesame seeds', '5', 'g'], ['Olive oil', '10', 'ml'], ['Lemons', '0.25', 'pc']] },
  { name: 'Tomato & mozzarella salad', kind: 'dish', description: 'Basil, olive oil', price: '8.00', lines: [['Tomatoes', '200', 'g'], ['Mozzarella', '125', 'g'], ['Basil', '5', 'g'], ['Olive oil', '15', 'ml']] },
];
const SECTIONS: [string, string[]][] = [
  ['Coffee', ['Espresso', 'Flat white', 'Latte', 'Cappuccino', 'Oat latte', 'Vanilla latte']],
  ['Tea & chocolate', ['Chai latte', 'Hot chocolate']],
  ['Cold drinks', ['Fresh orange juice']],
  ['Bakery', ['Butter croissant', 'Banana bread']],
  ['Lunch', ['Pesto mozzarella toastie', 'Smoked salmon on sourdough', 'Avocado toast', 'Tomato & mozzarella salad']],
];

/**
 * Corner Bean example: publishes "Winter 2026" as version 1, then leaves two realistic draft edits
 * (walnuts added to the banana bread loaf, hot chocolate repriced) and a milk price rise, so the
 * review screen has something to show straight away.
 */
export async function seedExampleCafe(tx: Tx, cafeId: string, userId: string) {
  const [cafe] = await tx.select({ name: cafes.name }).from(cafes).where(eq(cafes.id, cafeId));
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

  const slug = `${slugify(cafe.name).slice(0, 40)}-winter-${randomBytes(3).toString('hex')}`;
  const [menu] = await tx.insert(menus).values({ cafeId, title: 'Winter 2026', subtitle: 'Served 8 am – 4 pm · Ask us about oat milk', slug }).returning({ id: menus.id });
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
  const loaf = ids.get('Banana bread loaf')!.id;
  await tx.insert(recipeLines).values({ recipeId: loaf, position: 5, ingredientId: ids.get('Walnuts')!.id, quantity: '80', unit: 'g' });
  await tx.update(recipes).set({ sellPrice: '4.60' }).where(eq(recipes.id, ids.get('Hot chocolate')!.id));
  const milk = ids.get('Whole milk')!.id;
  await tx.update(ingredients).set({ packPrice: '2.4000' }).where(eq(ingredients.id, milk));
  await tx.insert(priceChanges).values({ cafeId, ingredientId: milk, oldPrice: '2.0000', newPrice: '2.4000', oldPackSize: '1000.0000', newPackSize: '1000.0000', changedAt: new Date(Date.now() - 2 * 86400_000) });
  return { menuId: menu.id, slug };
}
