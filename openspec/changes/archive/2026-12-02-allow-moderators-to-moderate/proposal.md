# Allow moderators to moderate

## Why

`ROLE.MODERATOR` exists in `@app/contracts`, but `AdminGuard` admits only `ROLE.ADMIN`, so moderators cannot approve, reject, block or unblock lots and cannot open the admin console. Every moderation action needs a full administrator today.

## What Changes

- Add `ModeratorGuard` (admin or moderator) and use it on `GET /lots/moderation` and the four moderation actions.
- Keep `AdminGuard` on category changes – moderators review content, they do not change the catalog structure.
- Admin console: let moderators in, hide the Categories section for them.

Affected apps: api, admin, shared. Capabilities: lot-moderation, admin-console.

## Non-goals

- Per-category moderator assignment.
- An audit log of moderation actions (separate change).

## Impact

- Authorization change: the security-auditor agent reviews the guard and its tests.
