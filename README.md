# MenuMint

**Know what every dish costs. Publish a menu you can trust.**

Know what every dish earns. Restaurants enter what they pay for ingredients once; MenuMint costs every dish exactly, warns when a supplier price rise pushes dishes under the profit target, suggests a fair new price, and publishes a QR menu whose allergen labels come straight from the ingredients.

**Live demo:** https://menumint-danialwajahat.vercel.app · **Part of:** The 50 Projects Challenge (Project 04/50)

![MenuMint overview: a beef price rise flags four burgers, each with a suggested price](docs/launch/screenshot-overview.png)

| Overview | Guest menu on a phone |
|---|---|
| ![Overview](docs/launch/screenshot-overview.png) | <img src="docs/launch/screenshot-guest-phone.png" alt="Guest menu filtered to hide tree nuts" width="300"> |

## What it does

- **Ingredients** with what you actually pay ("1 L for $2.40") and the allergens they contain.
- **Recipes** in a split editor. Cost, margin, derived allergens (with the ingredient each one comes from) and a guest preview update as you type. **Preps** such as pesto or vanilla syrup have a yield and can be used inside dishes.
- **Menus** with sections, a **review screen** that lists what guests will see differently (allergen changes first), and **publishing** as numbered, immutable versions.
- **QR menu** for guests: works without JavaScript, readable at 320 px, with an **"I avoid…"** filter that hides every dish that contains, or may contain, an allergen.
- **QR codes** as SVG or PNG, and printable A6 table cards.
- **Overview** of unpublished changes, margin bands (healthy, thin, low) and recent price changes.

Sign up with **"Start with an example burger restaurant"** to explore Northside Burger Co.: 34 ingredients, 15 dishes, a published menu with two edits waiting for review, and a beef price rise (+17%) that has pushed four burgers below the 70% target.

## The interesting part

**The menu can't lie about allergens.** Three decisions, each enforced and tested:

1. **Allergens are derived, never typed** ([ADR 001](docs/adr/001-derived-allergens.md)). Allergens live on ingredients only. A dish's labels are the union over its ingredients and preps, computed by a recursive SQL query with a cycle guard. The browser preview uses the same rules, and an integration test checks that both agree for every recipe.
2. **Published menus are immutable** ([ADR 002](docs/adr/002-immutable-published-versions.md)). Publishing writes a JSON snapshot with a SHA-256 of its canonical form. A Postgres trigger rejects any `UPDATE` or `DELETE` on published versions; only the delete-café path may purge them. Guests read only the live snapshot, so a half-finished edit never reaches a table.
3. **Exact money, explicit units** ([ADR 003](docs/adr/003-exact-money-and-units.md)). Postgres `numeric` and decimal.js, rounded once at display. kg↔g and L↔ml are exact. Converting ml to g is refused unless the ingredient has a density.

How to see it in the demo: sign up with the example restaurant, open **Menus → Review & publish**. "Chocolate brownie now contains Tree nuts" is listed first, because walnuts were added to the brownie tray (a prep) after version 1 was published.

```sql
UPDATE menu_versions SET snapshot = '{}' WHERE version_no = 1;
-- ERROR:  published menu versions are immutable
-- HINT:   Publish a new version instead
```

## Architecture

One Next.js app serves the owner's studio (`/studio`) and the public menu (`/m/[slug]`). Pure rules live in `src/domain` and are shared by server and browser; data access is in `src/server`; database guarantees are in SQL migrations. Details: [docs/02-architecture.md](docs/02-architecture.md).

## Tech stack

| Layer | Choice |
|---|---|
| App | Next.js 16 (App Router), React 19, TypeScript |
| Database | PostgreSQL (Neon, Singapore) with Drizzle ORM and SQL triggers |
| Money | decimal.js and Postgres `numeric` |
| Auth | Argon2id + JWT session cookie (jose) |
| UI | Tailwind CSS 4, Motion (animations), Radix Dialog, Lucide icons; Geist and Geist Mono |
| QR | `qrcode`, rendered on the server |
| Tests | Vitest, fast-check, Playwright, axe-core |
| Hosting | Vercel + Neon |

Design: [brand guidelines](docs/brand/brand-guidelines.md), [tokens](docs/brand/tokens.json) (the single source of colours, checked by a test) and [design direction](docs/03-design.md).

## Run locally

Requires Node 24 and Docker.

```bash
npm install
cp .env.example .env        # then set JWT_SECRET to 32+ random characters
npm run db:up               # Postgres 17 on port 5435
npm run db:migrate
npm run dev                 # http://localhost:3200
```

### Environment variables

| Name | Purpose | Example |
|---|---|---|
| `DATABASE_URL` | Postgres connection | `postgresql://menumint:menumint@localhost:5435/menumint` |
| `TEST_DATABASE_URL` | Database the integration tests reset | `…/menumint_test` |
| `JWT_SECRET` | Signs session cookies (32+ chars) | random |
| `APP_URL` | Public origin, used for QR codes | `http://localhost:3200` |

## Tests

```bash
npm test            # 22 unit tests: costing, units, allergens, diff, brand tokens (fast-check properties)
npm run test:int    # 8 tests on real Postgres: triggers, recursion, concurrent publish, throttling
npm run test:e2e    # 5 browser journeys with axe checks: Chromium and WebKit locally; Chromium, WebKit and Firefox in CI (15 runs)
```

Results and what they cover: [docs/04-qa.md](docs/04-qa.md).

## Limitations

- A portfolio demo: example restaurant data is illustrative, and each restaurant has fixed limits (300 ingredients, 200 recipes, 10 menus, 200 versions per menu).
- Allergen labels are only as correct as the ingredients the owner enters. The public menu says so in a fixed note.
- One owner per restaurant. No team roles, ordering, payments, POS integration, stock, nutrition values, translations or photo upload (common dishes get stock photos).
- Mass↔volume conversion needs a density per ingredient; the app never guesses.
- One currency per restaurant, shown with two decimals.

## Docs

- [Product definition](docs/01-product.md)
- [Architecture and stack](docs/02-architecture.md)
- [Design direction](docs/03-design.md) and [brand guidelines](docs/brand/brand-guidelines.md)
- [QA report](docs/04-qa.md)
- [Decision records](docs/adr/)
- [Launch pack](docs/launch/README.md)
