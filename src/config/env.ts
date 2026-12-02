export interface Env {
  NODE_ENV: string;
  PORT: number;
  DATABASE_URL: string;
  CORS_ORIGIN: string;
  LOG_LEVEL: string;
  MIGRATIONS_RUN: boolean;
}

/** Validates environment variables at startup: fail fast on missing config. */
export function validateEnv(raw: Record<string, unknown>): Env {
  const databaseUrl = raw.DATABASE_URL;
  if (typeof databaseUrl !== 'string' || databaseUrl.length === 0) {
    throw new Error('DATABASE_URL is required');
  }
  const port = Number(raw.PORT ?? 3000);
  if (!Number.isInteger(port)) throw new Error('PORT must be an integer');
  return {
    NODE_ENV: str(raw.NODE_ENV, 'development'),
    PORT: port,
    DATABASE_URL: databaseUrl,
    CORS_ORIGIN: str(raw.CORS_ORIGIN, 'http://localhost:4200'),
    LOG_LEVEL: str(raw.LOG_LEVEL, 'info'),
    MIGRATIONS_RUN: str(raw.MIGRATIONS_RUN, 'true') !== 'false',
  };
}

function str(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.length > 0 ? value : fallback;
}
