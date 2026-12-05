# ADR 002 — Published menus are immutable snapshots, enforced by Postgres

Status: accepted · 2026-12-05

## Context
Guests must only see what the owner reviewed. Editing a recipe should never silently change the live menu, and a bug in the app should not be able to rewrite history.

## Decision
- **Publish** builds a JSON snapshot of the menu (sections, dishes, descriptions, prices, derived allergens, may-contain, currency) and inserts it into `menu_versions` with `version_no = previous + 1`, `sha256` of the canonical JSON, `published_at` and `published_by`, then points `menus.live_version_id` at it. This happens in one transaction with `SELECT … FOR UPDATE` on the menu row, plus a unique `(menu_id, version_no)`.
- A trigger `menu_versions_immutable` raises on every UPDATE, and on DELETE unless the transaction has set `SET LOCAL menumint.purge = 'on'`. Only the delete-café service does that.
- The public route reads only `live_version_id`'s snapshot. Drafts are never queried there.
- Before publishing, the studio builds a draft snapshot with the same function and diffs it against the live one (`domain/diff.ts`). Allergen additions are listed first.

## Consequences
- History is auditable: `/m/[slug]/v/[n]` shows any past version, and its hash can be recomputed.
- Deleting a café is the only path that removes versions, and it is explicit.
- Snapshot size is small (a 40-dish menu is about 20 KB of JSON).

## Alternatives rejected
- Rendering the public menu from live recipe tables: edits would leak instantly.
- App-level "don't update" rules only: one missed code path breaks the guarantee.
