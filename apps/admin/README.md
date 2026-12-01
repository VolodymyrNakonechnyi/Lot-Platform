# Lot Platform – admin

Back-office app for administrators: lot moderation (approve, reject, block, unblock) through `GET /lots/moderation` and category management.

- React 19, Vite 8, TanStack Query, Zod contracts from `@app/contracts`.
- Runs on its own origin; the API must list it in `ADMIN_ORIGIN` (default `http://localhost:5174`).
- Only accounts with the `admin` role get in (see `AdminGuard` in the API).

```bash
pnpm --filter ./apps/admin dev    # http://localhost:5174
```
