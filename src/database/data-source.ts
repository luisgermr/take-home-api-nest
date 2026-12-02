// Used only by the TypeORM CLI (npm run migration:*).
import { DataSource } from 'typeorm';
import { typeOrmOptions } from './typeorm.options.js';

export default new DataSource(
  typeOrmOptions(
    // Migrations need a direct (unpooled) connection when the provider offers one (e.g. Neon).
    process.env.DATABASE_URL_UNPOOLED ??
      process.env.DATABASE_URL ??
      'postgres://app:app@localhost:5432/app',
  ),
);
