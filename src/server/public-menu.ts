import { isAllergen } from '@/domain/allergens';

export function parseAvoid(value: string | string[] | undefined) {
  const raw = (Array.isArray(value) ? value : value ? [value] : []).flatMap((v) => v.split(','));
  return [...new Set(raw.map((v) => v.trim()).filter(isAllergen))];
}
