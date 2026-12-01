## 1. Contracts and API

- [x] 1.1 Export `ROLES_THAT_MODERATE` from `@app/contracts`
- [x] 1.2 Add `ModeratorGuard` with unit tests (`feat(auth): add moderator guard`)
- [x] 1.3 Use it on the moderation queue and the four moderation actions

## 2. Admin console

- [x] 2.1 Admit moderators; hide Categories for non-admins (`feat(admin): let moderators moderate lots`)

## 3. Verification

- [ ] 3.1 `pnpm build:shared && pnpm typecheck && pnpm lint && pnpm test`
- [x] 3.2 Sign in as olena@example.com (moderator) and approve a pending lot in the console
- [x] 3.3 security-auditor agent reviews the diff; quality-gate verdict recorded
