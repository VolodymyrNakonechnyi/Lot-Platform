---
name: quality-gate
description: Decision rules for Lot-Platform branches – when the quality team says pass, pass-with-actions or block, and how to order the backlog. Load when deciding whether a branch is ready to merge or what the team should do first.
---

# Quality gate

## Block

Any of:

1. a confirmed `critical` or `high` security finding (codeqa `critical` level or `security-auditor` with an exploit);
2. a violated invariant from `lot-domain` with a failing regression test;
3. `pnpm typecheck` or existing tests fail;
4. a change in `apps/api/src/db/schema.ts` without a migration;
5. the quality grade dropped by a letter compared with `main`.

## Pass with actions

No blocker, but at least one of:

- a touched file is `high` risk and has no spec (`tests` action);
- a touched function has cyclomatic complexity > 20 (`refactor` action);
- `code-reviewer` left `major` comments.

## Pass

Otherwise.

## Backlog order

1. security and broken invariants (owner `security-auditor` / `test-engineer`);
2. `high`-risk files without tests;
3. hot spots (`review`): high churn and many authors;
4. refactoring of complex functions;
5. duplication and lint.

Inside a group, follow codeqa risk. Each item needs owner, files, action and evidence.
