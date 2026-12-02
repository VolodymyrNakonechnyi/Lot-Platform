# Design

- `apps/api/src/common/guards/moderator.guard.ts`: `ROLES_THAT_MODERATE = [ROLE.ADMIN, ROLE.MODERATOR]` exported from `@app/contracts`; the guard throws `ForbiddenException('Moderator only allowed')`.
- `LotsController`: replace `AdminGuard` with `ModeratorGuard` on `listLots` and `approve`/`reject`/`block`/`unblock`.
- `apps/admin`: gate on `ROLES_THAT_MODERATE.includes(me.role)`; render the Categories nav item only for `ROLE.ADMIN`.
- Tests: guard unit spec (admin, moderator, user, anonymous) and controller metadata spec that every moderation route carries `ModeratorGuard`.
