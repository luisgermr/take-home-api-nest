import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module.js';
import { setupApp } from './setup-app.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  app.useLogger(app.get(Logger));
  const config = app.get(ConfigService);
  app.enableCors({
    origin: config.getOrThrow<string>('CORS_ORIGIN'),
    exposedHeaders: ['X-Request-Id'],
  });
  app.enableShutdownHooks();
  setupApp(app);
  await app.listen(config.getOrThrow<number>('PORT'));
}
// No top-level await: serverless runtimes (Vercel) intercept listen() and import this module.
void bootstrap();
