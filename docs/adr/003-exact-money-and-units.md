# ADR 003 — Exact money and explicit units

Status: accepted · 2026-12-05

## Decision
- Prices: `numeric(12,4)` for pack prices, `numeric(10,2)` for sell prices. Quantities: `numeric(14,4)`.
- Every ingredient has a **base unit** (`g`, `ml`, `pc`). Packs are entered in g, kg, ml, L or pc and stored in the base unit.
- Recipe lines may use any unit of the same dimension. kg↔g and L↔ml are exact factors of 1000. **Mass↔volume is allowed only when the ingredient has a density (g per ml)**. Otherwise the line is refused with "We can't convert ml to g for flour without a density. Use grams, or add a density."
- Preps have a yield (quantity + unit). Their cost per base unit is total cost ÷ yield.
- All arithmetic uses decimal.js (precision 28) in `domain/costing.ts`. Values are rounded **once**, half-up to 2 decimals, at display. Margins are `(price − cost) ÷ price`, shown to one decimal place.
- Property-based tests (fast-check): unit round-trips are exact, totals don't depend on line order, scaling all quantities by k scales cost by k, and display rounding is within half a cent.

## Consequences
No floating-point drift, and no silent guesses about density.
