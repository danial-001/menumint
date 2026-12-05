import { describe, expect, it } from 'vitest';
import { diffMenus } from '@/domain/diff';
import { canonicalJson, type MenuSnapshot } from '@/domain/snapshot';

const base: MenuSnapshot = {
  schema: 1, cafe: { name: 'Corner Bean Café' }, currency: 'USD',
  menu: { title: 'Winter 2026', subtitle: '', slug: 'corner-bean' },
  sections: [
    { id: 's1', title: 'Coffee', dishes: [{ recipeId: 'latte', name: 'Latte', description: 'Double espresso', price: '4.50', allergens: ['milk'], mayContain: [] }] },
    { id: 's2', title: 'Bakery', dishes: [{ recipeId: 'bread', name: 'Banana bread', description: 'Toasted', price: '3.80', allergens: ['gluten', 'eggs'], mayContain: [] }] },
  ],
};

describe('draft vs live diff', () => {
  it('lists allergen additions first and flags them', () => {
    const draft = structuredClone(base);
    draft.sections[1].dishes[0].allergens.push('tree-nuts');
    draft.sections[0].dishes[0].price = '4.80';
    const changes = diffMenus(base, draft);
    expect(changes[0]).toMatchObject({ group: 'allergens', severity: 'attention', summary: 'Banana bread now contains Tree nuts' });
    expect(changes[1]).toMatchObject({ group: 'prices', before: '$4.50', after: '$4.80' });
  });

  it('reports added and removed dishes and nothing when identical', () => {
    expect(diffMenus(base, structuredClone(base))).toEqual([]);
    const draft = structuredClone(base);
    draft.sections[1].dishes = [];
    expect(diffMenus(base, draft)).toEqual([expect.objectContaining({ summary: 'Banana bread removed' })]);
  });

  it('treats a first publish as all-new dishes', () => {
    expect(diffMenus(null, base).map((c) => c.summary)).toEqual(['Latte added to Coffee', 'Banana bread added to Bakery']);
  });

  it('canonical JSON ignores key order', () => {
    expect(canonicalJson({ b: 1, a: [{ d: 2, c: 3 }] })).toBe('{"a":[{"c":3,"d":2}],"b":1}');
  });
});
