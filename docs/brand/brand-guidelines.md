# MenuMint — Brand Guidelines

Status: **draft for approval** (2026-12-05). Once approved, this file and [`tokens.json`](tokens.json) are locked before any UI code is written. Visual summary: [`menumint-brand-board.png`](menumint-brand-board.png).

> **v3 update (2026-12-05).** The brand moved to a neutral, product-first look: zinc neutrals with one emerald accent, Geist only (Fraunces retired), black primary buttons, 8/12 px radii. Token names below are kept so code did not churn; their current values live in `docs/brand/tokens.json`. Owners see *profit* rather than *margin*, with bands **Good / Watch / Too low**. The example is a burger restaurant, and copy says *restaurant* rather than *café*. See "v3" in `docs/03-design.md`.

## 1. Brand in one line

**MenuMint helps a small café know what every dish costs and publish a QR menu whose allergen labels are always correct.**

| | |
|---|---|
| Audience (studio) | Owner or head cook of a 1–3 site café, 15–60 menu items, working on a laptop or tablet between services |
| Audience (menu) | Café guests scanning a table QR on their phone, often in a hurry, sometimes with a food allergy |
| Personality | Warm, exact, trustworthy. A good café manager with a calculator. |
| Not | Corporate restaurant ERP, playful food-delivery app, or a generic SaaS dashboard |

## 2. Visual idea

**"Café warmth, ledger precision."** Two sides, one system:

- The **studio** feels like a tidy recipe ledger: cream canvas, white cards, flat tables, tabular numbers, mint used sparingly for actions.
- The **public menu** feels like a good printed café menu: Fraunces dish names, generous spacing, espresso header band, calm allergen chips.

It must look clearly different from the earlier projects: CoverLab (dark editor), LoanShelf (clean light SaaS) and DropDesk (navy and lime).

## 3. Logo

- **Mark:** a mint leaf inside a rounded-square tile. The leaf's midrib and two veins form a simple fork-and-menu rhythm. Tile radius 14/64 of the tile size.
- **Wordmark:** "Menu" in espresso-900 and "Mint" in mint-700, Fraunces 600, letter-spacing −1%.
- **Lockups:** horizontal (mark + wordmark), stacked, mark only. Light version (on cream or paper) and dark version (on espresso-900, "Menu" in cream-50 and "Mint" in foam-300).
- **Clear space:** half the tile height on every side. **Minimum size:** 20 px mark, 96 px horizontal lockup.
- **Don't:** recolour the leaf outside the palette, add shadows or gradients, stretch it, or place the light lockup on photos.

Required assets (built in `public/brand/`): `mark.svg`, `mark-tile.svg`, `lockup-light.svg`, `lockup-dark.svg`, favicon set, `apple-touch-icon.png`, Open Graph 1200×630.

## 4. Colour

Exact values live in [`tokens.json`](tokens.json). All ratios below are computed, not estimated.

| Token | Hex | Role | Contrast |
|---|---|---|---|
| espresso-900 | `#2E211A` | Text, dark surfaces | 14.47 on cream |
| mocha-600 | `#75573F` | Secondary text | 6.12 on cream |
| cream-50 | `#FBF6EE` | Canvas | — |
| paper | `#FFFFFF` | Cards, inputs | — |
| oat-200 | `#E3DACB` | Dividers (decorative) | — |
| oat-400 | `#9A8873` | Control borders | 3.18 (non-text) |
| mint-500 | `#1F9E78` | Logo, illustration. **Never text.** | 3.14 |
| mint-700 | `#157A5C` | Primary button, links, focus | white on it 5.29 |
| mint-900 / mint-50 | `#0F5E45` / `#E3F4EC` | Success, healthy margin | 6.80 |
| foam-300 | `#8FD9BD` | Accent on dark | 9.51 on espresso |
| saffron-800 / saffron-50 | `#7A4E00` / `#FCEFD6` | Allergen chips, thin margin | 6.33 |
| tomato-800 / tomato-50 | `#A33A26` / `#FBE7E2` | Errors, low margin | 5.53 |
| tomato-700 | `#B33A26` | Destructive button | white on it 5.92 |

**v2 additions: the roast register.** A second, dark surface for the landing hero, the studio sidebar, the live-result card and the guest menu header.

| Token | Hex | Role | Contrast |
|---|---|---|---|
| roast-950 | `#16100C` | Dark canvas | cream on it 17.53 |
| roast-800 | `#221813` | Raised dark surfaces | cream on it 16.16 |
| roast-700 | `#3A2C22` | Hairlines on dark (decorative) | — |
| latte-300 | `#C9B8A3` | Secondary text on dark | 9.76 on roast-950 |
| saffron-400 | `#E0A93B` | Thin-margin bars, glow accent. Never text on light. | 8.90 on roast-950 |

Light from the brand colours (mint and saffron radial glows, 16–35% opacity) is the only gradient allowed, plus the headline's cream → foam → saffron text gradient on dark.

**Proportion:** about 70% cream and paper, 20% espresso and mocha, 10% mint. Saffron and tomato appear only when they carry meaning.

**Rule: colour never carries meaning alone.** Every state is colour + icon + word.

## 5. Typography

| Role | Font | Use |
|---|---|---|
| Display | **Fraunces** 500–700 | Wordmark, page titles, dish names on the public menu |
| UI | **Geist** 400–700 | Interface, body, tables; `font-variant-numeric: tabular-nums` on every number |
| Data | **Geist Mono** 400–500 | Quantities, unit prices, version ids, menu slugs |

Scale (px): 44 display · 32 h1 · 22 h2 · 18 h3 · 16 body · 14 small · 12 micro. Minimum text on the public menu is 14 px; body is 16 px. All three fonts are open-licensed (SIL OFL) and self-hosted with `next/font`.

## 6. Allergen system (the most important component)

The product's promise rests on these chips, so they follow strict rules.

- Covers the **14 major allergens** used on UK and EU menus: celery, cereals containing gluten, crustaceans, eggs, fish, lupin, milk, molluscs, mustard, tree nuts, peanuts, sesame, soya, sulphites.
- **One visual style for all 14** (saffron-50 surface, saffron-800 text, a line icon, the word). Fourteen different colours cannot be told apart reliably, and colour must not be the signal. The icon and word are.
- "Contains" chips are filled. "May contain" (cross-contact, set per dish by the owner) chips use an outline with the words "May contain".
- A dish with no listed allergens says **"No listed allergens"** in words. It never shows an empty space.
- Screen readers hear one sentence per dish: "Contains milk, cereals containing gluten and tree nuts."
- Every public menu ends with the same line: "Allergen labels come from the café's recipes. If you have an allergy, please tell the staff before ordering."

## 7. Margin bands

| Band | Default rule | Treatment |
|---|---|---|
| Healthy | margin ≥ 65% | mint-50 / mint-900, trending-up icon, word "Healthy" |
| Thin | 50% – 64.9% | saffron-50 / saffron-800, minus icon, word "Thin" |
| Low | below 50% | tomato-50 / tomato-800, trending-down icon, word "Low" |

Thresholds are editable per café. Margins are shown with one decimal place in the studio and never on the public menu.

## 8. Iconography, imagery and shape

- **Icons:** Lucide, 1.75 px stroke, 20 px in UI and 16 px in chips. Custom allergen icons follow the same grid and stroke.
- **Photos:** dish photos are optional. Shoot or crop them at 4:3 in natural light, with no filters or text on images. When a dish has no photo, show no placeholder image. The card just stays compact.
- **Demo data:** realistic café, people and dish names (for example "Corner Bean Café", owner "Sara Malik"), never "Test Café" or "Lorem".
- **Shape:** radius 10 for controls, 16 for cards, 24 for sheets, pills for chips. Hairline dividers over heavy boxes.

## 9. Voice and copy

Friendly, specific and short, like a calm café manager.

| Do | Don't |
|---|---|
| "Banana bread now contains tree nuts. Review before publishing." | "Warning! Allergen change detected!!" |
| "Milk went up to $2.40 / L. 4 drinks changed cost." | "Data updated successfully." |
| "We can't convert ml to g without a density. Use grams for flour." | "Error 422: unit mismatch" |

No exclamation marks, no "Oops", no error codes in the UI. Money is written `$4.50`. Units are written `200 ml`, `18 g`, `1 pc`, with a space between number and unit.

## 10. Motion

v2: see [design direction → Motion rules](../03-design.md#motion-rules-v2). Base: 150–200 ms with `cubic-bezier(.2,.7,.2,1)`. When a cost changes, the number crossfades and its row tints for 600 ms. A new allergen chip scales in from 96%. With `prefers-reduced-motion`, there is no movement, only opacity.

## 11. Accessibility commitments

- WCAG 2.2 AA on every page. axe runs on every route in end-to-end tests.
- Public menu: works without JavaScript, readable at 200% zoom and 320 px width, real headings per section, prices announced with the dish name.
- Studio: full keyboard path for "edit recipe → review changes → publish". Focus ring is mint-700, 2 px, offset 2.

## 12. Consistency across the series (new from project 04)

What is now standard for every project, starting here:

1. **Brand board approved before code.** Earlier projects changed their look mid-build: LoanShelf's UI was redone twice and DropDesk replaced a first "tangerine" version. From now on, the board and tokens are a stage gate.
2. **Tokens as code, exact values.** DropDesk's design doc listed colours sampled from an image ("≈ #1B2847"). MenuMint's `tokens.json` is the single source and generates CSS variables and the Tailwind theme. A unit test fails if any documented text pair drops below 4.5:1.
3. **Same project frame.** Each project uses the same README header, the marker "Project NN / 50", the same `docs/` tree, and the same launch pack file names. Each project keeps its own identity inside that frame.
