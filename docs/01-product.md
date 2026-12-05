# MenuMint — Product

**One-line pitch.** MenuMint helps a small café know what every dish costs and publish a QR menu whose allergen labels are always correct.

**Owner user.** Sara Malik runs Corner Bean Café: 2 baristas, about 25 items. Recipes live in her head, purchase prices in a spreadsheet and the menu on paper. She doesn't know her real margin on a latte. Last month she added walnuts to the banana bread and forgot to update the menu.

**Guest user.** Isabel Moreno is at a table with a tree-nut allergy. She scans the QR code and wants to know, fast and with confidence, what she can order.

## Primary workflow

1. Sara creates her café (email + password). She can tick **"Start with the Corner Bean example"** to explore with realistic data, and delete it later.
2. She adds **ingredients** with what she pays: "Whole milk, 1 L for $2.00, contains Milk".
3. She builds **recipes** in the split editor: lines on the left (18 g espresso beans, 200 ml milk, 1 cup), a live phone preview on the right. Cost, margin and allergens update as she types. Allergens are **derived** from ingredients, so there's nothing to tick on the dish.
4. Shared preparations (house pesto, vanilla syrup) are **preps** with a yield. Dishes use them like ingredients, and their allergens and cost flow through.
5. She arranges a **menu** ("Winter 2026") in sections and presses **Review & publish**. MenuMint shows what changed since the live version, with allergen changes first ("Banana bread now contains Tree nuts").
6. Publishing creates an **immutable version**. The QR code always points at the live version. Guests never see a draft.
7. When milk goes up, Sara edits the price once and sees "4 recipes changed cost". The overview shows which dishes fell into a thin or low margin.
8. Isabel scans the QR, taps **"I avoid: Tree nuts"**, and the menu hides every dish containing nuts. It still works with JavaScript off.

## The engineering decisions this project proves

- **ADR 001 · Allergens are derived, never typed.** A dish's allergens are the union over its ingredients and preps, computed by a recursive SQL query. The browser preview uses the same rules, and a test checks that both agree.
- **ADR 002 · Published menus are immutable.** A Postgres trigger rejects UPDATE and DELETE on published versions. Each version stores a SHA-256 of its content.
- **ADR 003 · Exact money, explicit units.** `numeric` in Postgres, decimal.js in TypeScript. Rounding happens once, at display. Mass↔volume conversion is refused unless the ingredient has a density.

## v1 scope

| # | Feature | Notes |
|---|---|---|
| F1 | Sign up / in / out | Argon2id + JWT cookie (LoanShelf/DropDesk pattern). Sign-up creates user + café in one transaction. 5 failed logins / 15 min throttle. |
| F2 | Example café | Optional at sign-up: 24 ingredients, 3 preps, 16 dishes and a published "Winter 2026" menu, with realistic prices. |
| F3 | Ingredients | Table with search, category filter and allergen chips. Side-sheet editor: name, category, pack size + unit (g, kg, ml, L, pc), pack price, 14 allergens, optional density. Price edits show the impact ("affects 4 recipes") and are logged. |
| F4 | Recipes | List with cost, price, margin and band. Filter by band. Split editor with live cost, margin, derived allergens, "May contain" and a phone preview. Dish or prep (with yield). Cycle-safe. |
| F5 | Menus | Several menus per café (e.g. All-day, Winter). Sections and dishes, ordered with buttons (keyboard accessible). Slug per menu. |
| F6 | Review & publish | Draft-vs-live diff grouped as Allergens / Prices / Dishes / Text. Publish creates version N+1. Version history, each viewable read-only. |
| F7 | Public menu `/m/[slug]` | Server-rendered live snapshot. Section jump nav, dish cards, allergen chips, "I avoid" filter (GET form, no JS needed), disclaimer, "Version N · published date". |
| F8 | QR | QR SVG and PNG download, plus a printable A6 table card with the café name and logo mark. |
| F9 | Overview | Counts, margin distribution bar, low-margin dishes, recent price changes, unpublished-changes banner. |
| F10 | Settings | Café name, currency (USD, GBP, EUR, PKR), margin thresholds. Delete café (typed confirmation; the purge path is the only one allowed to remove versions). |
| F11 | Health | `GET /api/health` (status, version, DB reachable). |

## Not in v1

Team invites and roles beyond the owner, online ordering and payments, POS integration, stock counts, nutrition or calorie values, translations, dish photos, supplier price imports, and dark theme for the studio.

## Live-demo limits

Per café: 300 ingredients, 200 recipes, 10 menus, 200 published versions. Shown in Settings and the README.

## Success criteria

- [ ] An owner can go from an empty café to a published QR menu without help.
- [ ] Adding a nut ingredient to a prep labels every dish that uses it, and the diff flags it before publishing.
- [ ] A published version can't be changed, even with direct SQL from the app role.
- [ ] Costs match hand calculations to the cent; mismatched units give a clear message.
- [ ] The public menu works at 320 px, at 200% zoom, by keyboard and without JavaScript, and passes axe.
