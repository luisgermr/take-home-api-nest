# Take-home API · NestJS

[![CI](https://github.com/luisgermr/take-home-api-nest/actions/workflows/ci.yml/badge.svg)](https://github.com/luisgermr/take-home-api-nest/actions/workflows/ci.yml)
[![Coverage Status](https://coveralls.io/repos/github/luisgermr/take-home-api-nest/badge.svg?branch=main)](https://coveralls.io/github/luisgermr/take-home-api-nest?branch=main)
[![Release](https://img.shields.io/github/v/release/luisgermr/take-home-api-nest?sort=semver)](https://github.com/luisgermr/take-home-api-nest/releases)
[![Conventional Commits](https://img.shields.io/badge/Conventional%20Commits-1.0.0-fe5196?logo=conventionalcommits&logoColor=white)](https://www.conventionalcommits.org)
![Node.js](https://img.shields.io/badge/Node.js-24-5FA04E?logo=nodedotjs&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white)
![TypeORM](https://img.shields.io/badge/TypeORM-1-FE0803?logo=typeorm&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-4-6E9F18?logo=vitest&logoColor=white)

**Live:** [API docs (Swagger)](https://take-home-api-nest.vercel.app/docs) · [health](https://take-home-api-nest.vercel.app/api/health) · [demo front](https://take-home-web-sigma.vercel.app)

Production-minded REST API template for take-home challenges: NestJS 12, TypeORM 1 and PostgreSQL.
One example resource (`tasks`) runs through every layer, so a new feature is a copy of a known-good
path, not a blank page.

Companion repos with the same HTTP contract:
[take-home-api-fastapi](https://github.com/luisgermr/take-home-api-fastapi) (Python) and
[take-home-web](https://github.com/luisgermr/take-home-web) (Angular front).

## Quick start

```bash
cp .env.example .env
docker compose up -d db           # PostgreSQL only
npm ci
npm run start:dev                 # http://localhost:3000/docs (migrations run on startup)
npm run seed                      # optional demo data
```

Everything in Docker: `docker compose up --build` (API on :3000). Wipe the DB: `docker compose down -v`.

## Database: migrations and seeds

| Task                | Command                                                                          |
| ------------------- | -------------------------------------------------------------------------------- |
| Apply migrations    | automatic on startup, or `npm run migration:run`                                 |
| Create a migration  | `npm run migration:generate -- src/database/migrations/Name`                     |
| Revert the last one | `npm run migration:revert`                                                       |
| Seed demo data      | `npm run seed` (container: `docker compose exec api node dist/database/seed.js`) |

Seeds are idempotent (only an empty table is seeded) and go through the `CreateTask` use case,
so demo rows obey the same domain rules as real ones.

## API

| Method   | Path                              | Result                                                            |
| -------- | --------------------------------- | ----------------------------------------------------------------- |
| `POST`   | `/api/v1/tasks`                   | 201 task · 400 invalid input · 422 domain rule (e.g. blank title) |
| `GET`    | `/api/v1/tasks?limit=20&offset=0` | 200 `{ items, total, limit, offset }`                             |
| `GET`    | `/api/v1/tasks/:id`               | 200 · 404                                                         |
| `PATCH`  | `/api/v1/tasks/:id`               | 200 · 400 · 404                                                   |
| `DELETE` | `/api/v1/tasks/:id`               | 204 · 404                                                         |
| `GET`    | `/api/health`                     | 200 `{ status, db }` (checks the DB)                              |

Errors follow [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457) (`application/problem+json`):

```json
{
  "type": "about:blank",
  "title": "Not Found",
  "status": 404,
  "detail": "Task 7f… not found",
  "instance": "/api/v1/tasks/7f…",
  "requestId": "3c9e…"
}
```

Validation errors (400) add `errors: string[]`, one per invalid field. Unknown errors return a
generic 500 and are logged; internals never reach the client.

**Logging**: structured JSON (pino via `nestjs-pino`), one line per request with method, path,
status and duration. Every request gets an id (`X-Request-Id`, taken from the caller or
generated) that is echoed in the response, included in every log line and in error bodies.
Pretty-printed in development; `authorization`/`cookie` headers are redacted.

Swagger UI at `/docs` (OpenAPI JSON at `/docs-json`). JSON is camelCase. Versioning is by URI
(`/api/v1`): a breaking change adds `/api/v2` next to v1.

## Architecture

Clean Architecture; dependencies point inwards only.

```
src/
├── modules/tasks/
│   ├── domain/          entity + rules + errors + ports (no Nest/TypeORM imports)
│   ├── application/     use cases, one class per action
│   ├── infrastructure/  TypeORM entity + repository adapter, clock, id generator
│   ├── presentation/    controller + DTOs (validation, OpenAPI)
│   └── tasks.module.ts  composition root: binds ports to adapters
├── database/            TypeORM options (shared by app and CLI) + migrations
├── common/              RFC 9457 error filter, structured logging
├── config/              env validation (fail fast)
├── health/
└── setup-app.ts         prefix, versioning, validation, Swagger (shared by main and tests)
```

- **Domain** rules live in the entity (e.g. a title can't be blank → `InvalidTaskError` → 422).
- **Ports** (`TaskRepository`, `Clock`, `IdGenerator`) are abstract classes used as Nest DI tokens.
- **Validation**: DTOs with class-validator (whitelist, forbid unknown fields) → 400.
- **Schema** changes only through migrations, applied on startup. `synchronize` is never used.

### SOLID, DRY, YAGNI

| Principle             | Where                                                                                 |
| --------------------- | ------------------------------------------------------------------------------------- |
| Single responsibility | One use case per class; controller only translates HTTP                               |
| Open/closed           | New behaviour = new use case / adapter, existing ones untouched                       |
| Liskov                | The in-memory repository in tests replaces the TypeORM one                            |
| Interface segregation | Small ports (`Clock`, `IdGenerator`, `TaskRepository`)                                |
| Dependency inversion  | Use cases depend on ports; `tasks.module.ts` binds the adapters                       |
| DRY                   | `setup-app.ts` used by app and tests; `typeorm.options.ts` used by app and CLI        |
| YAGNI                 | One module, no generic base repository, no auth or cache until the challenge needs it |

## Quality

| Check       | Tool                                                    | Command                |
| ----------- | ------------------------------------------------------- | ---------------------- |
| Format      | Prettier                                                | `npm run format:check` |
| Lint        | oxlint (type-aware)                                     | `npm run lint`         |
| Types       | `tsc --noEmit`, strict                                  | `npm run typecheck`    |
| Unit        | Vitest: use cases with in-memory fakes                  | `npm test`             |
| Integration | Vitest + Supertest + Testcontainers PostgreSQL (Docker) | `npm run test:int`     |
| Coverage    | V8, lcov → Coveralls                                    | `npm run test:cov`     |

## CI/CD and versioning

- **CI** (GitHub Actions, `.github/workflows/ci.yml`): format, lint, types, build, unit + integration
  tests with coverage uploaded to Coveralls, and a Docker build.
- **Versioning**: [Conventional Commits](https://www.conventionalcommits.org) (`feat:`, `fix:`,
  `feat!:`). release-please keeps a release PR with CHANGELOG and SemVer bump; merging it tags
  `vX.Y.Z`, creates the GitHub release and pushes `ghcr.io/luisgermr/take-home-api-nest:X.Y.Z`.
- **Deployment (Vercel)**: zero-config NestJS function, Git integration (production on `main`,
  preview per PR) and Neon Postgres from the Vercel Marketplace. `vercel-build` builds and, only
  for production deployments, runs the migrations over `DATABASE_URL_UNPOOLED`; the function itself
  starts with `MIGRATIONS_RUN=false`. Previews share no migrations with production.
- **Docker**: multi-stage, non-root image with healthcheck for any container host; it applies
  migrations on startup (`MIGRATIONS_RUN=true`, the default).

## Contributing

- Git hooks are installed by `npm ci` (husky): **pre-commit** runs lint-staged (oxlint + Prettier on
  staged files) and **commit-msg** runs commitlint ([Conventional Commits](https://www.conventionalcommits.org)).
- `main` is protected: changes go through a PR with green CI (quality, Docker build and commitlint).
- Dependabot opens weekly grouped updates for npm, GitHub Actions and Docker.

## Configuration

| Variable         | Example                                 | Notes                                           |
| ---------------- | --------------------------------------- | ----------------------------------------------- |
| `DATABASE_URL`   | `postgres://app:app@localhost:5432/app` | Required; the app fails fast if missing         |
| `PORT`           | `3000`                                  |                                                 |
| `MIGRATIONS_RUN` | `true`                                  | Apply migrations on startup (`false` on Vercel) |
| `LOG_LEVEL`      | `info`                                  | `debug`, `warn`, `silent`…                      |
| `CORS_ORIGIN`    | `http://localhost:4200`                 |                                                 |
| `POSTGRES_*`     | `POSTGRES_USER=app`                     | Used by docker compose                          |

`.env.example` is committed; `.env` is git-ignored (`cp .env.example .env`).

## Adding a feature

1. Domain: entity/rules and ports, unit tests first.
2. Application: one use case per action.
3. Infrastructure: TypeORM entity, migration (`npm run migration:generate -- src/database/migrations/Name`,
   then register it in `src/database/typeorm.options.ts`) and repository adapter.
4. Presentation: DTO with validation, endpoint, OpenAPI decorators.
5. Integration test for the endpoint.
6. Conventional Commit.

## Decisions and trade-offs

- Offset pagination: enough for the example; use cursors for large or fast-changing lists.
- Timestamps come from the domain (injected `Clock`), so rules and tests are deterministic.
- Migrations run on startup: right for one instance; with replicas, run them as a release step.
- ESM + explicit TypeORM column types: no reliance on decorator metadata for the ORM.
- npm lockfile: if `npm ci` fails on Linux with `Missing: … from lock file`, regenerate it from
  scratch (`rm -rf node_modules package-lock.json && npm install`).
