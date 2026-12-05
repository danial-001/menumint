# ADR 005 — The public menu works without JavaScript

Status: accepted · 2026-12-05

Guests scan on unknown phones, often on weak café Wi-Fi. The public menu is a Server Component that renders the live snapshot to plain HTML:

- **"I avoid" filter** is a GET form (`?avoid=milk,tree-nuts`). It works with JS off. With JS on, it filters instantly without a reload and keeps the URL in sync.
- No client JavaScript is required to read the menu. Fonts are self-hosted and preloaded.
- Each version page is cacheable. Publishing calls `revalidatePath('/m/[slug]')`.
- Accessibility: one `h1`, an `h2` per section, an `h3` per dish. The price is read together with the dish name. Allergens are a list with a single readable sentence per dish.
