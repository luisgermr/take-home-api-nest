# api-nest

[![CI](https://github.com/luisgermr/take-home-templates/actions/workflows/ci.yml/badge.svg)](https://github.com/luisgermr/take-home-templates/actions/workflows/ci.yml)
[![Coverage Status](https://coveralls.io/repos/github/luisgermr/take-home-templates/badge.svg?branch=main)](https://coveralls.io/github/luisgermr/take-home-templates?branch=main)
[![api-nest](https://img.shields.io/github/v/release/luisgermr/take-home-templates?filter=api-nest-v*&label=api-nest&sort=semver)](https://github.com/luisgermr/take-home-templates/releases?q=api-nest&expanded=true)
![Node.js](https://img.shields.io/badge/Node.js-24-5FA04E?logo=nodedotjs&logoColor=white) ![NestJS](https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white) ![TypeORM](https://img.shields.io/badge/TypeORM-1-FE0803?logo=typeorm&logoColor=white) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?logo=postgresql&logoColor=white) ![Vitest](https://img.shields.io/badge/Vitest-4-6E9F18?logo=vitest&logoColor=white)

NestJS 12 + TypeORM 1 + PostgreSQL. Architecture, contract and conventions: see the [root README](../README.md).

```bash
cp .env.example .env && npm ci
npm run start:dev            # http://localhost:3000/docs
npm test                     # unit
npm run test:int             # integration (Docker)
npm run test:cov             # both, with coverage
npm run lint && npm run format:check && npm run typecheck
npm run migration:generate -- src/database/migrations/AddSomething
```

Register each new migration in `src/database/typeorm.options.ts` (explicit imports, ESM-friendly).
