import type { Currency } from './money';

export interface SnapshotDish {
  recipeId: string;
  name: string;
  description: string;
  price: string; // 2 dp
  allergens: string[];
  mayContain: string[];
}
export interface MenuSnapshot {
  schema: 1;
  cafe: { name: string };
  menu: { title: string; subtitle: string; slug: string };
  currency: Currency;
  sections: { id: string; title: string; dishes: SnapshotDish[] }[];
}

/** Canonical JSON (sorted keys) so the SHA-256 of a version can be recomputed by anyone. */
export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(',')}}`;
  }
  return JSON.stringify(value);
}
