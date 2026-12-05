# MenuMint — Architecture and Tech Stack

Status: **accepted** (2026-12-05). ADRs live in [`adr/`](adr/). Visual summary: [`visuals/menumint-tech-stack.png`](visuals/menumint-tech-stack.png).

## Stack at a glance

| Layer | Choice | Why this, for this product |
|---|---|---|
| App framework | **Next.js 16 (App Router), React 19, TypeScript** | One codebase for the private studio and the public menu. Server Components render the menu as plain HTML. |
| Database | **PostgreSQL 18 on Neon** (Singapore, `sin1`) | Exact `numeric` money, relational recipes, and triggers that enforce rules inside the database. |
| ORM / migrations | **Drizzle ORM + drizzle-kit** | New for the series (projects 02 and 03 used Prisma). SQL-shaped queries, typed results, and plain SQL migrations where triggers and views live. |
| Money and units | **decimal.js** in one `domain/` module | No floating-point money. Costs keep 4 decimal places internally and round once, half-up, for display. |
| Validation | **Zod 4** | One schema per form and server action, shared by client and server. |
| Auth | **JWT session cookie (jose) + Argon2id** | Same proven pattern as LoanShelf v3 and DropDesk. Each sign-up owns one café; team roles are out of v1. |
| UI | **Tailwind CSS 4 + Radix primitives + Lucide icons** | Theme generated from `docs/brand/tokens.json`. Radix handles dialogs, tabs, menus and popovers accessibly. |
| Fonts | **Fraunces, Geist, Geist Mono** via `next/font` | Self-hosted, no layout shift, open licences. |
| QR codes | **`qrcode`** (server-side SVG and PNG) | A printable A6 table card page with print CSS. No third-party QR service. |
| Unit and integration tests | **Vitest** (+ Postgres in Docker) | Domain maths, allergen derivation, and the database rules that block changes to published versions. |
| End-to-end and accessibility | **Playwright + @axe-core/playwright** | Chromium and WebKit locally; Chromium, WebKit and Firefox in CI. |
| CI | **GitHub Actions** | Lint, typecheck, unit, integration (Postgres service), e2e, contrast test. |
| Hosting | **Vercel + Neon** (`V+DB`) | Same deploy path as LoanShelf and DropDesk, so it is fast and well understood. |

## The three engineering decisions (become ADRs)

### ADR-001 · Allergens are derived, never typed on a dish
Allergens are stored on **ingredients** only. A dish's allergens are the union over its ingredients and sub-recipes (for example a house pesto used in three sandwiches), computed by one recursive SQL query with a cycle guard. The dish editor has no allergen checkboxes. The only manual input is "May contain" (cross-contact), which is labelled as such.

### ADR-002 · The public menu is an immutable published snapshot
Pressing **Publish** writes a `menu_versions` row: the full menu as JSONB (dishes, prices, derived allergens) plus a SHA-256 of its content. A **Postgres trigger rejects any UPDATE or DELETE** on published versions, so not even a bug in the app can alter what guests saw. `menus.live_version_id` points to the current version. The public route `/m/[slug]` reads only that snapshot, is cached, and is revalidated with `revalidateTag` on publish. Before publishing, the studio shows a **draft-vs-live diff**: added and removed allergens first, then price and cost changes.

### ADR-003 · Exact money and explicit units
- Purchase prices are stored as `numeric(12,4)` per pack, with the pack size in a **base unit**: grams, millilitres or pieces.
- Recipe lines convert kg↔g and L↔ml exactly. **Mass↔volume conversion is refused** unless the ingredient has a density, with a clear message. The app does not guess.
- All arithmetic runs through decimal.js in `src/domain/costing.ts`. Property-based tests (fast-check) check the invariants: unit round-trips are exact, line order never changes a total, and rounding happens once.

## Data model (first sketch)

```
cafes ─┬─ users (owner)
       ├─ ingredients (name, pack_price numeric, pack_size, base_unit, density?, allergens[])
       ├─ recipes (name, kind: dish | sub_recipe, sell_price numeric?, may_contain[])
       │    └─ recipe_lines (ingredient_id | sub_recipe_id, quantity, unit)
       ├─ menus (slug, title, season, live_version_id)
       │    ├─ menu_sections → menu_items (recipe_id, position)
       │    └─ menu_versions (version_no, snapshot jsonb, sha256, published_at, published_by)  ← immutable
       └─ price_history (ingredient_id, old, new, changed_at)   ← drives "4 drinks changed cost"
```

## Routes

| Route | Who | Rendering |
|---|---|---|
| `/` | Visitor | Sign-in / create café |
| `/studio` | Owner | Recipes, ingredients, menus, margins |
| `/studio/recipes/[id]` | Owner | **Split editor**: recipe cost on the left, live phone preview on the right |
| `/studio/menus/[id]/publish` | Owner | Draft-vs-live diff, then publish |
| `/m/[slug]` | Guests | Cached server HTML of the live snapshot, works without JavaScript |
| `/m/[slug]/v/[n]` | Anyone with link | Read-only past version (audit) |

## Quality gates (stricter than projects 01–03)

1. **Tokens test:** fails if any text pair listed in `tokens.json` is below 4.5:1.
2. **Database rules tested directly:** integration tests try to UPDATE and DELETE a published version and expect the trigger to reject it.
3. **axe on every route**, including the public menu at 320 px and 200% zoom.
4. **Screenshot QA at five widths** (320, 390, 768, 1280, 1440) committed to `docs/qa/screens`.
5. **Lighthouse budget** for the public menu, measured and reported only for the environment it ran in.

## What is deliberately out of v1

Online ordering and payments, POS integrations, stock levels and inventory counts, nutrition and calorie values, multi-language menus, and automatic supplier price imports. The README lists these as limitations.

## Build and launch workflow (same as LoanShelf and DropDesk)

Claude writes the blueprint (product, architecture, ADRs, `AGENTS.md`, `CODEX_PROMPT.md`, explainer). Codex builds it. Claude reviews the build log and sessions, makes enhancements, deploys to Vercel + Neon, runs tests against the live site, and prepares the launch pack. **GitHub:** `github.com/danial-001/menumint`, private until shipped. **LinkedIn:** posted as "Project 04/50" only after your explicit yes.
