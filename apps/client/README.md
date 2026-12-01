# Lot Platform – client

Buyer and seller web app: catalog of live auctions with category filter, lot page with bidding, sign-in, e-mail verification and password reset.

- React 19, Vite 8, TanStack Query (server state, polling of prices), Zod contracts from `@app/contracts`.
- Talks to the API at `VITE_API_URL` (default `http://localhost:3000`) with the session cookie; the API must list this origin in `WEB_ORIGIN`.

```bash
pnpm --filter ./apps/client dev   # http://localhost:5173
```
