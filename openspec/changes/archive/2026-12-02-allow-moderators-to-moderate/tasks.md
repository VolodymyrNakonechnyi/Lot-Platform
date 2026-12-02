## 1. Contracts and API

- [x] 1.1 Export `ROLES_THAT_MODERATE` from `@app/contracts`
- [x] 1.2 Add `ModeratorGuard` with unit tests (`feat(auth): add moderator guard`)
- [x] 1.3 Use it on the moderation queue and the four moderation actions
- [x] 1.4 Pass the acting user to the moderation actions; 403 when the moderator sells the lot (review finding, `fix(lots): forbid moderating own lots`)
- [x] 1.5 Service and controller tests named after the scenarios; replace the stale `should be defined` specs

## 2. Admin console

- [x] 2.1 Admit moderators; hide Categories for non-admins (`feat(admin): let moderators moderate lots`)
- [x] 2.2 `admin-console` MODIFIED delta for "Admin-only access" (review finding)

## 3. Verification

- [x] 3.1 `pnpm build:shared && pnpm typecheck && pnpm lint && pnpm test` – typecheck and lint pass; tests 71/78, all `lots` suites pass; the 7 failing `CategoriesService` tests fail on the base too and are fixed by `scope-attribute-keys-per-category`
- [x] 3.2 Sign in as olena@example.com (moderator) and approve a pending lot in the console
- [x] 3.3 security-auditor agent reviews the diff; quality-gate verdict recorded
