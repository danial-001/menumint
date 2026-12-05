# MenuMint — Design Direction

The identity, palette, type and component rules are in [`brand/brand-guidelines.md`](brand/brand-guidelines.md), and the exact values are in [`brand/tokens.json`](brand/tokens.json). The approved board is [`brand/menumint-brand-board.png`](brand/menumint-brand-board.png). This file covers what the research added and how each screen is built.

## Research that shaped it (2026-12-05)

| Source | What we took |
|---|---|
| ui-ux-pro-max design database (query: restaurant/café SaaS) | It confirmed warm brown + cream with a restaurant serif for this category. Its checklist became ours: SVG icons only, visible focus, 150–300 ms transitions, and checks at 375/768/1024/1440. We kept our own mint accent so the studio reads as a modern tool rather than a restaurant website. |
| Anthropic's `frontend-design` skill guidance | A deliberate aesthetic instead of a generic dashboard. Distinctive display type (Fraunces) and no Inter or purple gradients. Composition with intent: one signature screen (split recipe editor) rather than many identical cards. |
| Linear | Restraint: quiet chrome, one accent, content first, keyboard-reachable everything. |
| Stripe dashboard tables | Dense but calm tables. Right-aligned tabular numbers, units in mono, hairline rows, status as icon + word. |
| Mercury | Money that feels trustworthy. Large numerals for the three key figures (cost, price, margin) and subtle colour for meaning. |
| SaaS dashboard trends 2026 roundups | Progressive disclosure: the overview shows only what needs a decision next (unpublished changes, low margins, recent price moves). |

## Signature screens

1. **Split recipe editor** (`/studio/recipes/[id]`). On the left: name, kind, price, lines table with inline quantity and unit, an "Add ingredient or prep" combobox, and a may-contain picker. On the right, sticky: three big figures (Cost · Price · Margin with its band), derived allergen chips with "from Walnuts, Whole milk" provenance, and a phone frame showing the guest's dish card exactly as published. Every change updates the right side immediately.
2. **Review & publish** (`/studio/menus/[id]/publish`). A diff list with Allergens first (saffron), then Prices, Dishes added/removed and Text. Each row shows before → after. The publish button names the version ("Publish version 12").
3. **Public menu** (`/m/[slug]`). An espresso header band with the café name in Fraunces and the menu name and version in foam. A sticky section chip bar. Dish rows have the Fraunces name, Geist price, a mocha description and saffron allergen chips. The "I avoid" sheet holds 14 toggles. Below that is a disclaimer, then "Made with MenuMint".

## App shell

A 248 px left sidebar on cream with the logo, café name and nav (Overview, Ingredients, Recipes, Menus, Settings), Lucide icons and a mint-700 active marker. The top bar holds the page title in Fraunces and a context action. Below 1024 px the sidebar becomes a top bar with a menu sheet. The content area has a max width of 1280 px and 32 px gutters.

## States

| State | Treatment |
|---|---|
| Empty | One sentence explaining the next step, plus the primary action (e.g. "Add your first ingredient, then recipes can use it"). No illustrations. |
| Loading | Skeleton rows matching the real layout, so there is no layout shift. |
| Error | A field-level message beside the field, plus a summary at the top of long forms. Calm wording, no codes. |
| Success | An inline toast in an `aria-live` region ("Saved · Latte now costs $0.92"). |
| Unpublished changes | A saffron banner on the overview and menu pages: "3 changes since version 11 · Review & publish". |

## Motion

150–200 ms ease-out. Changed figures crossfade, and a changed row tints mint-50 for 600 ms. New allergen chips scale in from 96%. Sheets slide 16 px. With `prefers-reduced-motion`, only opacity changes.

## Accessibility

- Keyboard path: create ingredient → recipe → add lines → menu → review → publish, without a mouse.
- Contrast pairs are checked by `tests/unit/tokens.test.ts`.
- `aria-live` for save confirmations and cost updates (polite, debounced).
- Breakpoints: 320, 390, 768, 1024, 1280, 1440. No horizontal scroll at any of them.
- Touch targets are at least 44 px on the public menu.
