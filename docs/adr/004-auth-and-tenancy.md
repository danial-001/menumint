# ADR 004 — Accounts and café scoping

Status: accepted · 2026-12-05

Reuses the pattern proven in LoanShelf v3 and DropDesk:

- Email + password, hashed with Argon2id (`@node-rs/argon2`). Session is an HS256 JWT (jose) in an HttpOnly, SameSite=Lax, Secure cookie, valid for 7 days.
- Each user owns exactly one café. Every studio query is scoped by `cafe_id` taken from the session. Never from the request.
- Login throttling: 5 failures per email+IP in 15 minutes, stored in Postgres.
- Content Security Policy with per-request nonces. Public menus are cacheable; studio pages are `no-store`.
