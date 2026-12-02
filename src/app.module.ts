import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { validateEnv } from './config/env.js';
import { typeOrmOptions } from './database/typeorm.options.js';
import { HealthController } from './health/health.controller.js';
import { TasksModule } from './modules/tasks/tasks.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnv }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        typeOrmOptions(config.getOrThrow<string>('DATABASE_URL')),
    }),
    TasksModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
