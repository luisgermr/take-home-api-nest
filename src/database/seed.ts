// Seeds demo data: `npm run seed` (dev) or `node dist/database/seed.js` (built/container).
import { NestFactory } from '@nestjs/core';
import { Logger } from 'nestjs-pino';
import { AppModule } from '../app.module.js';
import { seedTasks } from '../modules/tasks/application/seed-tasks.js';
import { CreateTask, ListTasks } from '../modules/tasks/application/task.use-cases.js';

const app = await NestFactory.createApplicationContext(AppModule, { bufferLogs: true });
app.useLogger(app.get(Logger));
const created = await seedTasks(app.get(ListTasks), app.get(CreateTask));
app.get(Logger).log(created > 0 ? `Seeded ${created} tasks` : 'Tasks table not empty; skipped');
await app.close();
