import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const tokens = JSON.parse(readFileSync('docs/brand/tokens.json', 'utf8')) as { color: Record<string, { value: string }>; contrast: Record<string, number> };
const css = readFileSync('src/app/globals.css', 'utf8');

const cssName: Record<string, string> = {
  'espresso-900': 'espresso', 'mocha-600': 'mocha', 'cream-50': 'cream', paper: 'paper', 'oat-200': 'oat-200', 'oat-400': 'oat-400',
  'mint-50': 'mint-50', 'mint-500': 'mint-500', 'mint-700': 'mint-700', 'mint-900': 'mint-900', 'foam-300': 'foam',
  'saffron-50': 'saffron-50', 'saffron-800': 'saffron-800', 'tomato-50': 'tomato-50', 'tomato-700': 'tomato-700', 'tomato-800': 'tomato-800',
  'roast-950': 'roast-950', 'roast-800': 'roast-800', 'roast-700': 'roast-700', 'latte-300': 'latte', 'saffron-400': 'saffron-400',
};

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const ratio = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

describe('brand tokens (docs/brand/tokens.json is the source of truth)', () => {
  it('globals.css uses exactly the token values', () => {
    for (const [token, { value }] of Object.entries(tokens.color)) {
      const match = css.match(new RegExp(`--color-${cssName[token]}:[ \\t]*(#[0-9A-Fa-f]{6})`));
      expect(match?.[1]?.toUpperCase(), token).toBe(value.toUpperCase());
    }
  });

  it('every documented pair has the contrast it claims, and text pairs reach WCAG AA', () => {
    for (const [pair, claimed] of Object.entries(tokens.contrast)) {
      const [fg, bg] = pair.replace(/ \(.*\)$/, '').split(' on ');
      const measured = ratio(tokens.color[fg].value, tokens.color[bg].value);
      expect(measured, pair).toBeCloseTo(claimed, 1);
      if (!pair.includes('non-text')) expect(measured, pair).toBeGreaterThanOrEqual(4.5);
      else expect(measured, pair).toBeGreaterThanOrEqual(3);
    }
  });
});
