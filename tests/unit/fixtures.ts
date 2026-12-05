import type { CostBook, CostIngredient, CostRecipe } from '@/domain/costing';

export const ingredients: CostIngredient[] = [
  { id: 'beans', name: 'Espresso beans', baseUnit: 'g', packSize: '1000', packPrice: '24.00' },
  { id: 'milk', name: 'Whole milk', baseUnit: 'ml', packSize: '1000', packPrice: '2.00', density: '1.03' },
  { id: 'cup', name: 'Paper cup + lid', baseUnit: 'pc', packSize: '50', packPrice: '4.50' },
  { id: 'walnuts', name: 'Walnuts', baseUnit: 'g', packSize: '500', packPrice: '6.00' },
  { id: 'flour', name: 'Plain flour', baseUnit: 'g', packSize: '1500', packPrice: '1.95' },
  { id: 'basil', name: 'Basil', baseUnit: 'g', packSize: '100', packPrice: '2.50' },
  { id: 'pine', name: 'Pine nuts', baseUnit: 'g', packSize: '200', packPrice: '7.80' },
  { id: 'oil', name: 'Olive oil', baseUnit: 'ml', packSize: '1000', packPrice: '9.00' },
];

export const recipes: CostRecipe[] = [
  { id: 'latte', name: 'Latte', kind: 'dish', sellPrice: '4.50', lines: [
    { ingredientId: 'beans', quantity: '18', unit: 'g' },
    { ingredientId: 'milk', quantity: '200', unit: 'ml' },
    { ingredientId: 'cup', quantity: '1', unit: 'pc' },
  ] },
  { id: 'pesto', name: 'House pesto', kind: 'prep', yieldQuantity: '300', yieldUnit: 'g', lines: [
    { ingredientId: 'basil', quantity: '100', unit: 'g' },
    { ingredientId: 'pine', quantity: '50', unit: 'g' },
    { ingredientId: 'oil', quantity: '150', unit: 'ml' },
  ] },
  { id: 'sandwich', name: 'Pesto sandwich', kind: 'dish', sellPrice: '7.50', lines: [
    { prepId: 'pesto', quantity: '30', unit: 'g' },
    { ingredientId: 'flour', quantity: '0.12', unit: 'kg' },
  ] },
];

export const book: CostBook = {
  ingredients: new Map(ingredients.map((i) => [i.id, i])),
  recipes: new Map(recipes.map((r) => [r.id, r])),
};

export const allergenGraph = {
  ingredients: new Map([
    ['beans', { name: 'Espresso beans', allergens: [] }],
    ['milk', { name: 'Whole milk', allergens: ['milk'] }],
    ['cup', { name: 'Paper cup + lid', allergens: [] }],
    ['walnuts', { name: 'Walnuts', allergens: ['tree-nuts'] }],
    ['flour', { name: 'Plain flour', allergens: ['gluten'] }],
    ['basil', { name: 'Basil', allergens: [] }],
    ['pine', { name: 'Pine nuts', allergens: ['tree-nuts'] }],
    ['oil', { name: 'Olive oil', allergens: [] }],
    ['parmesan', { name: 'Parmesan', allergens: ['milk'] }],
  ]),
  recipes: new Map<string, { lines: { ingredientId?: string | null; prepId?: string | null }[] }>(recipes.map((r) => [r.id, { lines: [...r.lines] }])),
};
