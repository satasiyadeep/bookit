# Architecture Decision Log

This document records foundational technical decisions for **BookIt**, including context, the choice made, and trade-offs.

---

## ADR-001: Monorepo with npm Workspaces

- **Status:** Accepted
- **Context:** BookIt will consist of a backend API (`apps/api`) and a React web frontend (`apps/web`), plus potential shared packages (e.g., validation schemas or types) later.
- **Decision:** Use a single repository managed with built-in **npm workspaces** (`"workspaces": ["apps/*"]`).
- **Why:**
  - Zero extra tooling required (built directly into npm).
  - Enables sharing ESLint, Prettier, Husky, and CI configuration from the root.
  - Makes future code sharing between `apps/api` and `apps/web` straightforward via workspace packages without cross-repo coordination.
- **Trade-offs:** Slightly more care needed in `Dockerfile` (requires building from repo root so `package-lock.json` is available) and workspace-aware scripts.

---

## ADR-002: Vitest + Supertest for Testing

- **Status:** Accepted
- **Context:** We need a fast test runner with first-class TypeScript ESM support and HTTP endpoint testing without brittle setup.
- **Decision:** Use **Vitest** as the test runner and **Supertest** for HTTP assertions against the Express app.
- **Why:**
  - Vitest supports TypeScript and ESM (`NodeNext`) natively out of the box without Babel or complex `ts-jest` transforms.
  - Fast startup and watch mode improve developer feedback loops.
  - Supertest integrates cleanly with Express `app` instances for end-to-end HTTP route, header, and error-handler testing.
- **Trade-offs:** Supertest opens an ephemeral local socket per request when passed an Express `app` directly, which requires loopback network permission in sandboxed environments.

---

## ADR-003: Separating `app.ts` and `server.ts`

- **Status:** Accepted
- **Context:** If Express app creation and `app.listen()` live in the same file, importing the app in tests immediately opens a network port and starts background listeners.
- **Decision:** Separate Express configuration (`createApp()` in `apps/api/src/app.ts`) from process startup and shutdown (`apps/api/src/server.ts`).
- **Why:**
  - Tests can import `createApp()` without causing `EADDRINUSE` port conflicts when running in parallel.
  - Keeps HTTP routing, middleware, and error handling cleanly decoupled from process concerns (`PORT` binding, `SIGTERM`/`SIGINT` graceful shutdown).
- **Trade-offs:** One extra small file (`server.ts`), which is well worth the testability and separation of concerns.

---

## ADR-004: Zod for Startup Environment Validation

- **Status:** Accepted
- **Context:** Missing or malformed environment variables (like an invalid `PORT` or `CORS_ORIGIN`) often cause subtle runtime bugs deep inside libraries instead of failing immediately at boot.
- **Decision:** Parse and validate `process.env` at startup using a **Zod** schema in `apps/api/src/config/env.ts` (`parseEnv`).
- **Why:**
  - Fails fast on boot with a clear, human-readable list of every invalid variable.
  - Gives the rest of the application a single, strictly typed `env` object (e.g., `env.PORT` is guaranteed to be a valid integer `1..65535`).
  - Reuses the same validation tool (Zod) we will use for HTTP request validation.
- **Trade-offs:** Adds a tiny startup validation step; `parseEnv` is exported as a pure function so tests can verify failure behavior without mutating global `process.env`.
