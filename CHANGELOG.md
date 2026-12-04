# Changelog

## 1.0.0 (2026-12-02)


### Features

* **api-nest:** NestJS + TypeORM template with clean architecture ([f89c88b](https://github.com/luisgermr/take-home-api-nest/commit/f89c88b64953bc672d946453e226a74f23692853))
* deploy on vercel (node 24, build-time migrations, MIGRATIONS_RUN) ([b36f05e](https://github.com/luisgermr/take-home-api-nest/commit/b36f05ecc02db4cdbf7d7da8f4c6a95cebeda5c6))
* expose X-Request-Id to browsers via CORS ([008b38a](https://github.com/luisgermr/take-home-api-nest/commit/008b38a02bff603757c4ef942aa66828212ddae5))
* idempotent demo seed through the CreateTask use case ([37a8d4f](https://github.com/luisgermr/take-home-api-nest/commit/37a8d4faf1fe67828b30ccdd00bd72e0e5ad327d))
* problem details (RFC 9457) for every error response ([876ddf7](https://github.com/luisgermr/take-home-api-nest/commit/876ddf74c45fbe3fbb1c6c627bfc2780cf4d4594))
* structured request logging with request id (pino) ([56022b8](https://github.com/luisgermr/take-home-api-nest/commit/56022b8a8d64d0e83cd6700c0dba6f2d18574410))


### Bug Fixes

* start nest without top-level await so vercel can load the module ([7d96c8d](https://github.com/luisgermr/take-home-api-nest/commit/7d96c8d7962ecebdd3a7fa0eed9c577f4d34aaeb))
