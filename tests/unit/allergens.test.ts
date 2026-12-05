import { describe, expect, it } from 'vitest';
import { allergenSentence, deriveAllergens, sortAllergens, wouldCycle } from '@/domain/allergens';
import { allergenGraph } from './fixtures';

describe('derived allergens (ADR 001)', () => {
  it('derives dish allergens from ingredients, with provenance', () => {
    const latte = deriveAllergens('latte', allergenGraph);
    expect(latte.contains).toEqual(['milk']);
    expect(latte.sources.get('milk')).toEqual(['Whole milk']);
  });

  it('follows preps recursively', () => {
    const sandwich = deriveAllergens('sandwich', allergenGraph);
    expect(sandwich.contains).toEqual(['gluten', 'tree-nuts']);
    expect(sandwich.sources.get('tree-nuts')).toEqual(['Pine nuts']);
  });

  it('adding a nut ingredient to a prep labels every dish that uses it', () => {
    const graph = structuredClone(allergenGraph);
    graph.recipes.set('pesto', { lines: [...graph.recipes.get('pesto')!.lines, { ingredientId: 'parmesan' }] });
    expect(deriveAllergens('sandwich', graph).contains).toEqual(['gluten', 'milk', 'tree-nuts']);
  });

  it('detects cycles through preps', () => {
    expect(wouldCycle('pesto', 'pesto', allergenGraph)).toBe(true);
    expect(wouldCycle('pesto', 'sandwich', allergenGraph)).toBe(true);
    expect(wouldCycle('sandwich', 'pesto', allergenGraph)).toBe(false);
  });

  it('reads as one sentence for screen readers, in a fixed order', () => {
    expect(sortAllergens(['tree-nuts', 'milk', 'gluten', 'milk', 'nonsense'])).toEqual(['gluten', 'milk', 'tree-nuts']);
    expect(allergenSentence(['tree-nuts', 'gluten', 'milk'])).toBe('Contains cereals containing gluten, milk and tree nuts');
    expect(allergenSentence([])).toBe('No listed allergens');
  });
});
