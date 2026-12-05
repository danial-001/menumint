# MenuMint — Design Direction

The identity, palette, type and component rules are in [`brand/brand-guidelines.md`](brand/brand-guidelines.md), and the exact values are in [`brand/tokens.json`](brand/tokens.json). The approved board is [`brand/menumint-brand-board.png`](brand/menumint-brand-board.png). This file covers what the research added and how each screen is built.

## v3: neutral, product-first (2026-12-05, evening)

Feedback on v2: the dark "roast" look and the separate marketing home page made the product harder to understand, the café example felt niche, and the video leaned on code. v3 answers each point.

- **No marketing site.** `/` is the sign-in / sign-up screen. Left: the form. Right: the problem in one sentence ("Your suppliers raised prices. Your menu didn't notice.") and an animated card that plays the whole story on the example burger: beef +17% → cost $3.11 → $3.41 → margin 70.4% → 67.5% (Watch) → "Charge $11.40" → back to 70.1%. `/start` redirects here.
- **Neutral, modern look.** Token names are unchanged but their values moved to a zinc scale with one emerald accent (contrast re-verified by `tests/unit/tokens.test.ts`). Geist for everything (Fraunces retired), 8/12 px radii, hairline borders, black primary buttons, light sidebar with a sliding active pill.
- **An example everyone recognises.** A burger restaurant (Northside Burger Co.) in US dollars with a 70% target margin: six burgers, sides, shakes, a brownie. The story is built into the data: beef mince rose two days ago and four beef dishes fell under target.
- **Plain words.** "Margin" became *profit*; bands are **Good / Watch / Too low**; "Recipes" is **Dishes** in the nav; "café" is *restaurant*.
- **Problem → fix on the overview.** An alert names the ingredient, the rise and the dishes it hit; "See the fixes" filters the animated dish cards to *Below target*. Every card shows photo, price, what it costs, what you keep, a margin bar with the target marker, allergens, and, when below target, a suggested price (`suggestedPrice()` in `domain/costing.ts`: cost ÷ (1 − target), rounded up to the next 10 cents). The dish editor has a one-click **Use $11.40** button.
- **Food photos where they help.** A stock-photo library keyed by dish name (see `docs/brand/photo-credits.md`); tinted icon tiles otherwise. The guest menu shows thumbnails.
- **Motion with meaning only.** Cards enter with a short stagger, filters animate layout (Motion `layoutId`/`AnimatePresence`), margin bars grow to their value, numbers roll when they change. Reduced motion turns all of it into instant state changes.

## v2 redesign (2026-12-05, same day)

The first release looked correct but flat: beige cards on beige, a sign-up form as the home page, no movement. v2 keeps every token and rule from v1 and adds a second, darker register plus motion that explains the product.

### Competitor and reference research

| Source | What it showed | What v2 does |
|---|---|---|
| meez (recipe costing, market leader) | Dark gradient hero; the product itself (a recipe card with portion cost and allergen count) sits right under the headline | Dark "roast" hero with the real recipe editor under the headline |
| Apicbase | Dashboard screenshot as the hero, warm yellow brand surface | Overview gets real charts (margin by dish) rather than only numbers |
| Linear, Resend | Near-black hero, big serif or tight sans headline, soft light beams, product UI framed in glass | `glow-hero` (mint + saffron radial light), grid lines, grain, `glass-dark` window frames |
| SaaS landing roundups 2026 (SaaSFrame, Webflow, Magic UI) | "Product in the hero" is now the norm; static screenshots read as a product sitting still | The hero runs a live loop: milk rises → line re-costs → margin ring moves → version 2 publishes to a phone |
| Claude Code skills: Anthropic `frontend-design`, `ui-ux-pro-max`, motion skills (`web-motion-design`, `emilkowalski-motion`) | Commit to one aesthetic; motion must mean something; respect reduced motion | Warm editorial + dark roast; every animation shows a cause and effect (a cost changing, a chip appearing, a version going live) |

### What changed

- **Landing page** (`/`): sticky dark nav; hero with italic gradient line and the live demo; facts strip; three-step "How it works"; a bento of animated visuals (allergen trace diagram with flowing edges, margin bars, review diff, version timeline); an "Under the hood" section showing the real Postgres error; a final call to action. Sign-up moved to `/start`, a split page with a dark brand panel.
- **Studio shell**: dark roast sidebar with a spring-animated active pill (Motion `layoutId`), café avatar, and a page-enter animation on every navigation.
- **Overview**: count-up KPI tiles, segmented margin bar, a "margin by dish" bar chart with the healthy line, price changes with percentage change, and a dark "Your menus" card with links to the live menu and QR.
- **Recipe editor**: dark live-result card with a margin ring, a "where the cost goes" share bar, values that bump when they change, and allergen provenance as a small timeline.
- **Guest menu**: dark header with a pulsing "Live · v2" badge, a scroll-spy section bar, dotted price leaders, dish counts per section. On desktop the menu floats as a sheet over the dark canvas.

### v2.1 refinements (owner review)

- The home page speaks to café owners only: no GitHub, source code, SQL or "challenge" mentions, and no "New" announcement pill. The footer is plain navigation.
- Real food photography (Unsplash, see [photo credits](brand/photo-credits.md)): a "Your dishes" gallery with each dish's real cost, margin and allergens; a barista photo in "Why it's safe"; a café counter behind the final call to action; and a coffee-and-pastries panel on the sign-up page.
- Sign-up fits one screen on desktop with no page scrollbars; the background grid lines are gone there.
- Settings: section navigation, café profile with a live preview, margin targets with a live band bar and a worked example, account and usage cards, and a delete button that stays disabled until the café name is typed.
- One layout rhythm everywhere (`.wrap`: 1200 px max, 20/32/40 px gutters; `.section`: 88/120 px vertical); sticky action bars use the same gutters (`.bleed`).

### Motion rules (v2)

| Use | Timing |
|---|---|
| Value changes (cost, margin) | 450 ms bump; ring and bars tween 700–900 ms |
| Entrances (cards, rows, chips) | 320–700 ms rise, staggered 45–120 ms |
| Scroll reveal | Only content that starts below the fold is hidden, so the first screen never flashes and no-JS shows everything |
| Ambient (hero loop, floating phone, flowing edges, live dot) | Loops; all stop under `prefers-reduced-motion` |

With reduced motion, every movement becomes a short fade, loops stop, and the hero shows its "after" state. End-to-end tests wait for finite animations to finish before measuring contrast.

## Research that shaped v1 (2026-12-05)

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

(v1; v2 moved the sidebar to the dark roast surface, 256 px.) A 248 px left sidebar on cream with the logo, café name and nav (Overview, Ingredients, Recipes, Menus, Settings), Lucide icons and a mint-700 active marker. The top bar holds the page title in Fraunces and a context action. Below 1024 px the sidebar becomes a top bar with a menu sheet. The content area has a max width of 1280 px and 32 px gutters.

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
