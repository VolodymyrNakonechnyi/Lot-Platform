# Lot-Platform – guide for coding agents

Online auction platform: sellers publish lots, buyers place bids, moderators approve or block lots, the outbid bidder gets an e-mail.

## Stack

| Part      | Path                                 | Tech                                                                                                                                                                                  |
| --------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| API       | `apps/api`                           | NestJS 12 on Fastify, Drizzle ORM + PostgreSQL, BullMQ + Redis (queues, cache, throttling), `@nestjs/authentication` (password, magic link, OIDC, MFA, sessions, JWT), `@nestjs/mail` |
| Client    | `apps/client`                        | buyer and seller app (port 5173): catalog, lot page, bidding, sign-in; React 19, Vite 8, TanStack Query, Zod, oxlint                                                                  |
| Admin     | `apps/admin`                         | moderation and categories (port 5174, `ADMIN_ORIGIN`); same stack, admin role only                                                                                                    |
| Contracts | `packages/shared` (`@app/contracts`) | Zod schemas, enums (`LOT_STATUS`, `ROLE`), DTO types shared by API and web                                                                                                            |
| Infra     | `docker-compose.yml`                 | Postgres, Redis, Mailpit                                                                                                                                                              |

## Commands

```bash
pnpm install
pnpm db:up                  # postgres + redis + mailpit
pnpm build:shared           # always before API/web typecheck
pnpm dev:client             # http://localhost:5173
pnpm dev:admin              # http://localhost:5174
pnpm typecheck
pnpm lint
pnpm test                   # jest (api)
pnpm --filter ./apps/api test:e2e
pnpm --filter ./apps/api db:generate   # after schema.ts changes
```

Commits follow Conventional Commits (`commitlint`), `husky` runs `lint-staged` and `pnpm typecheck` on pre-commit. Never bypass hooks.

## Architecture rules

- One NestJS module per bounded context: `auth`, `user`, `lots`, `categories`, `queue`, `mail`, `db`.
- Lot lifecycle is the State pattern in `apps/api/src/lots/state`: `LotContext` delegates to one state class per `LOT_STATUS`. A new transition is a method on every state; forbidden transitions throw `ConflictException`. Status changes go through `LotStatusStore.changeStatus(id, from, to)`, which is a compare-and-set (`WHERE status = from`).
- Side effects (mail, notifications) leave the request path through `EventEmitter2` events → BullMQ producers → processors (`*.listener.ts`, `*-queue.producer.ts`, `*.processor.ts`).
- Input and output validation lives in `packages/shared` Zod schemas; the API uses `nestjs-zod` pipes and the serializer interceptor. Do not validate by hand in controllers.
- Money (`startPrice`, `minBidStep`, `bids.amount`) is `numeric` in Postgres and a string in TypeScript.

## Agent team

The team lives in `.omp/agents` (oh-my-pi) and shares skills from `.claude/skills` and MCP servers from `.mcp.json` (Pencil). Start it with:

```bash
omp "Run the quality-lead agent on the current branch"
```

| Agent              | Role                                                                                                                                                                                                 |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `quality-lead`     | coordinator and decision agent: runs the measurement (`codeqa-analyze` skill), assigns work to specialists, merges their findings, applies the `quality-gate` skill, writes `docs/quality/REPORT.md` |
| `architect`        | module boundaries, state machine, queues; keeps `docs/design/architecture.pen` in sync through Pencil                                                                                                |
| `security-auditor` | auth, guards, throttling, secrets, uploads, bidding races                                                                                                                                            |
| `test-engineer`    | writes and runs Jest specs for the riskiest modules without tests                                                                                                                                    |
| `code-reviewer`    | reviews a diff against this guide and the `lot-domain` invariants                                                                                                                                    |
| `ui-designer`      | Pencil screens in `docs/design/screens.pen`, checks React pages against them                                                                                                                         |

Skills: `codeqa-analyze`, `quality-gate`, `lot-domain`, `nestjs-conventions`, `pencil-design`.

Agents propose; a human merges. No agent pushes to `main`.
