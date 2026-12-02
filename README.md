# api-nest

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
