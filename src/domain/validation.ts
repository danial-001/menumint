import { z } from 'zod';
import { ALLERGEN_IDS } from './allergens';
import { CURRENCIES } from './money';
import { UNITS } from './units';
import { DomainError } from './errors';

const text = (max: number) => z.string().trim().min(1, 'Required').max(max, `Keep it under ${max} characters`);
const decimalString = (max: number, label = 'a number') =>
  z.string().trim().regex(/^\d{1,9}(\.\d{1,4})?$/, `Enter ${label}`).refine((v) => Number(v) <= max, `That's more than ${max}`);
const positive = (max: number, label?: string) => decimalString(max, label).refine((v) => Number(v) > 0, 'Must be more than zero');

export const signupInput = z.object({
  name: text(80),
  cafe: text(80),
  email: z.email('Enter a valid email').transform((v) => v.toLowerCase()),
  password: z.string().min(10, 'Use at least 10 characters').max(200),
  example: z.boolean().default(false),
});
export const loginInput = z.object({
  email: z.email('Enter a valid email').transform((v) => v.toLowerCase()),
  password: z.string().min(1, 'Required').max(200),
});

export const ingredientInput = z.object({
  name: text(80),
  category: text(40),
  packSize: positive(1_000_000, 'the pack size'),
  packUnit: z.enum(UNITS),
  packPrice: decimalString(100_000, 'a price'),
  density: z.preprocess((v) => (v === '' ? undefined : v), positive(30, 'a density').optional()),
  allergens: z.array(z.enum(ALLERGEN_IDS)).max(14),
});

export const recipeInput = z.object({
  name: text(80),
  kind: z.enum(['dish', 'prep']),
  description: z.string().trim().max(240, 'Keep it under 240 characters'),
  sellPrice: z.preprocess((v) => (v === '' ? undefined : v), positive(100_000, 'a price').optional()),
  yieldQuantity: z.preprocess((v) => (v === '' ? undefined : v), positive(1_000_000, 'the yield').optional()),
  yieldUnit: z.preprocess((v) => (v === '' ? undefined : v), z.enum(UNITS).optional()),
  mayContain: z.array(z.enum(ALLERGEN_IDS)).max(14),
  lines: z.array(z.object({
    ingredientId: z.uuid().nullable().optional(),
    prepId: z.uuid().nullable().optional(),
    quantity: positive(1_000_000, 'a quantity'),
    unit: z.enum(UNITS),
  }).refine((l) => Boolean(l.ingredientId) !== Boolean(l.prepId), 'Pick an ingredient or a prep')).max(40),
}).superRefine((r, ctx) => {
  if (r.kind === 'dish' && !r.sellPrice) ctx.addIssue({ code: 'custom', path: ['sellPrice'], message: 'Dishes need a selling price' });
  if (r.kind === 'prep' && (!r.yieldQuantity || !r.yieldUnit)) ctx.addIssue({ code: 'custom', path: ['yieldQuantity'], message: 'Preps need a yield' });
});

export const slug = z.string().trim().toLowerCase().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and hyphens').min(3, 'At least 3 characters').max(60);
export const menuInput = z.object({
  title: text(60),
  subtitle: z.string().trim().max(120),
  slug,
  sections: z.array(z.object({
    id: z.string().max(64).optional(),
    title: text(40),
    dishes: z.array(z.uuid()).max(60),
  })).max(12),
});

export const settingsInput = z.object({
  name: text(80),
  currency: z.enum(CURRENCIES),
  healthyFrom: z.coerce.number().min(1).max(100),
  thinFrom: z.coerce.number().min(0).max(99),
}).refine((s) => s.thinFrom < s.healthyFrom, { path: ['thinFrom'], message: 'Thin must start below Healthy' });

export function parse<T extends z.ZodType>(schema: T, input: unknown): z.output<T> {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join('.') || 'form';
    fields[key] ??= issue.message;
  }
  throw new DomainError('INVALID_INPUT', fields);
}

export const slugify = (value: string) =>
  value.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'menu';
