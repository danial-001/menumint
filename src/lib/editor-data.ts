import type { CostIngredient, CostRecipe } from '@/domain/costing';
import type { Unit } from '@/domain/units';

export interface EditorIngredient extends CostIngredient { allergens: string[]; packUnit: Unit }
export interface EditorRecipe extends CostRecipe { description: string; mayContain: string[] }

export function toEditorRecipe(r: { id: string; name: string; kind: 'dish' | 'prep'; description: string; sellPrice: string | null; yieldQuantity: string | null; yieldUnit: Unit | null; mayContain: string[]; lines: { ingredientId: string | null; prepId: string | null; quantity: string; unit: Unit }[] }): EditorRecipe {
  return { id: r.id, name: r.name, kind: r.kind, description: r.description, sellPrice: r.sellPrice, yieldQuantity: r.yieldQuantity, yieldUnit: r.yieldUnit, mayContain: r.mayContain, lines: r.lines.map((l) => ({ ingredientId: l.ingredientId, prepId: l.prepId, quantity: l.quantity, unit: l.unit })) };
}
