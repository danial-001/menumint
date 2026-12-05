# MenuMint — working notes

## Commands
| | |
|---|---|
| Start Postgres | `npm run db:up` (Docker, port 5435) |
| Apply migrations | `npm run db:migrate` |
| New migration from schema | `npm run db:generate` (custom SQL guards live in `drizzle/0001_database_guards.sql`) |
| Dev server | `npm run dev` (port 3200) |
| Unit / integration / e2e | `npm test` · `npm run test:int` · `npm run test:e2e` |

## Structure
- `src/domain/`: pure rules shared by server and browser: units, costing (decimal.js), allergen derivation, menu diff, snapshot hashing. No I/O.
- `src/server/`: Drizzle schema and client, services (one per area), the recursive allergen SQL, auth.
- `src/app/`: App Router pages. `/studio/*` is the owner's studio; `/m/[slug]` is the public menu.
- `src/components/`: UI. `menu-view.tsx` renders both the public menu and every studio preview, so previews can't drift from what guests see.
- `docs/`: product, architecture, design, QA, ADRs, brand tokens.

## Rules
- Never type allergens on a dish. They come from ingredients (ADR 001).
- Never update or delete `menu_versions`. The database refuses it; only `deleteCafe` may purge (ADR 002).
- Money and quantities go through `src/domain/decimal.ts`; round once, at display (ADR 003).
- Colours come from `docs/brand/tokens.json`; `tests/unit/tokens.test.ts` keeps `globals.css` in sync and checks contrast.
- Every state uses colour + icon + word. Run axe in e2e for any new page.
