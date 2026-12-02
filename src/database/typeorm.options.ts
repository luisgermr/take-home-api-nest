import type { DataSourceOptions } from 'typeorm';
import { TaskOrmEntity } from '../modules/tasks/infrastructure/task.orm-entity.js';
import { CreateTasks1764633600000 } from './migrations/1764633600000-CreateTasks.js';

/** Single source of TypeORM config, shared by the app and the migrations CLI. */
export function typeOrmOptions(url: string, runMigrations = true): DataSourceOptions {
  return {
    type: 'postgres',
    url,
    entities: [TaskOrmEntity],
    migrations: [CreateTasks1764633600000],
    // Containers apply pending migrations on startup; serverless (Vercel) migrates at build time.
    migrationsRun: runMigrations,
    synchronize: false, // never let the ORM alter the schema implicitly
  };
}
