# CLAUDE.md

Guidance for AI coding agents working in the **BookIt** repository.

## Project Overview

BookIt is a multi-tenant slot and appointment booking engine where customers book time slots with providers (turfs, clinics, salons) and pay online.

## Tech Stack

- **Runtime & Language:** Node.js 22 LTS, TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`, ESM `NodeNext`)
- **Backend (`apps/api`):** Express 5, Zod, Pino / `pino-http`, Helmet, CORS, dotenv
- **Testing:** Vitest, Supertest
- **Data Stores (local & prod):** PostgreSQL 17, Redis 8 (Docker Compose locally)
- **Tooling:** npm workspaces, ESLint 10 (flat config + `typescript-eslint`), Prettier, Husky + `lint-staged`, GitHub Actions
- **Frontend (planned):** React in `apps/web`

## Folder Structure

```text
bookit/
├── .github/workflows/ci.yml   # CI checks on push/PR to main
├── .husky/                    # pre-commit (lint-staged) & pre-push (typecheck)
├── apps/
│   └── api/
│       ├── src/
│       │   ├── config/        # env.ts (Zod validation), logger.ts (Pino)
│       │   ├── routes/        # Express route modules (e.g. health.ts)
│       │   ├── app.ts         # Express app factory (no port binding)
│       │   └── server.ts      # HTTP server startup & SIGTERM/SIGINT shutdown
│       ├── tests/             # Vitest + Supertest specs
│       ├── Dockerfile         # Multi-stage production image
│       ├── tsconfig.json      # Strict typecheck config (src + tests)
│       └── tsconfig.build.json# Production build config (src -> dist)
├── docs/
│   └── decisions.md           # Architecture Decision Records
├── docker-compose.yml         # PostgreSQL and Redis for local development
├── eslint.config.mjs          # Shared ESLint flat config
└── package.json               # Root workspace scripts & lint-staged config
```

## Naming Conventions

- **Files & directories:** `kebab-case` for multi-word filenames (e.g., `error-handler.ts`, `booking-slot.ts`), lowercase directories.
- **Types, interfaces, classes:** `PascalCase` (e.g., `HttpError`, `HealthResponse`).
- **Variables, functions, methods:** `camelCase` (e.g., `createApp`, `parseEnv`).
- **Environment variables & constants:** `UPPER_SNAKE_CASE` (e.g., `PORT`, `CORS_ORIGIN`, `DATABASE_URL`).
- **Test files:** `<subject>.test.ts` inside `apps/api/tests/`.
- **Imports:** Always use `.js` extensions on relative TypeScript imports (`import { createApp } from '../src/app.js'`) because `apps/api` uses ESM (`NodeNext`).

## Engineering Rules

- **Validate all input with Zod:** Environment variables, route params, query strings, and request bodies must be validated with Zod schemas at the boundary. Fail fast with clear error messages.
- **Every new endpoint needs tests:** Add Supertest integration tests for happy paths, validation errors, and failure cases before considering an endpoint complete.
- **Never change files outside the task:** Stay strictly within the scope of the requested task; do not refactor unrelated code or touch unrelated configs.
- **Never commit secrets:** Keep real credentials in `.env` (gitignored). Only commit safe placeholders in `.env.example`.
- **Ask before adding dependencies:** Do not install new npm packages without explaining why they are needed and getting explicit approval. Pin exact versions (`--save-exact`).
- **Keep diffs small:** Make focused, logical changes and small commits with clear Conventional Commit messages.
- **Prefer simple, readable code over clever code:** Write straightforward functions, shallow control flow, and explicit types. Avoid premature abstractions.
- **Keep `app.ts` decoupled from `server.ts`:** Never call `app.listen()` inside `app.ts` so tests can exercise the Express app without binding a real port.
- **Verify before finishing:** Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` after changes.
