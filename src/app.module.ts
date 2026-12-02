import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerModule } from 'nestjs-pino';
import { loggerParams } from './common/logging.js';
import { validateEnv } from './config/env.js';
import { typeOrmOptions } from './database/typeorm.options.js';
import { HealthController } from './health/health.controller.js';
import { TasksModule } from './modules/tasks/tasks.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    LoggerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        loggerParams(
          config.getOrThrow<string>('LOG_LEVEL'),
          config.getOrThrow<string>('NODE_ENV') === 'development',
        ),
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        typeOrmOptions(
          config.getOrThrow<string>('DATABASE_URL'),
          config.getOrThrow<boolean>('MIGRATIONS_RUN'),
        ),
    }),
    TasksModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
