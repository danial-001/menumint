# ADR 001 — Allergens are derived from ingredients, never typed on a dish

Status: accepted · 2026-12-05

## Context
The real-world failure MenuMint exists to prevent: a recipe changes (walnuts added) and the menu's allergen label doesn't. If a dish has its own allergen checkboxes, they will drift from the recipe sooner or later.

## Decision
- Allergens are stored **only on ingredients**, as a Postgres `allergen[]` enum array covering the 14 UK/EU major allergens.
- A dish's "contains" set is the union over its lines, following preps (sub-recipes) recursively. The authoritative version is one recursive CTE (`server/queries/allergens.ts`) with a depth limit of 8 and a path array as the cycle guard.
- The browser editor computes the same union with `domain/allergens.ts` for the live preview. An integration test seeds a nested prep graph and asserts both give the same answer.
- The only manual input on a dish is **"May contain"** (cross-contact). It is shown with a different chip style and the words "May contain".
- Saving a line that would create a cycle (A uses B uses A) is refused in the domain layer, and the query's cycle guard backs it up.

## Consequences
- The dish editor has no allergen checkboxes, which removes a whole class of error.
- An ingredient's allergen change affects every dish that uses it. The publish diff surfaces it before guests see it.
- Allergens still depend on the owner entering ingredients correctly. The public menu says so in a fixed disclaimer.

## Alternatives rejected
- Checkboxes per dish with a "suggested" hint: still drifts.
- Storing a computed allergen column on recipes: it needs invalidation on every ingredient or prep edit. Computing at read and publish time is cheap at café scale.
