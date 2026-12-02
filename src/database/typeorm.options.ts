import type { DataSourceOptions } from 'typeorm';
import { TaskOrmEntity } from '../modules/tasks/infrastructure/task.orm-entity.js';
import { CreateTasks1764633600000 } from './migrations/1764633600000-CreateTasks.js';

/** Single source of TypeORM config, shared by the app and the migrations CLI. */
export function typeOrmOptions(url: string): DataSourceOptions {
  return {
    type: 'postgres',
    url,
    entities: [TaskOrmEntity],
    migrations: [CreateTasks1764633600000],
    migrationsRun: true, // the app applies pending migrations on startup
    synchronize: false, // never let the ORM alter the schema implicitly
  };
}
