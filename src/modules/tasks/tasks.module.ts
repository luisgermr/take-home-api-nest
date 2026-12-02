import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  CreateTask,
  DeleteTask,
  GetTask,
  ListTasks,
  UpdateTask,
} from './application/task.use-cases.js';
import { Clock, IdGenerator, TaskRepository } from './domain/task.repository.js';
import { SystemClock, UuidGenerator } from './infrastructure/system-ports.js';
import { TaskOrmEntity } from './infrastructure/task.orm-entity.js';
import { TypeOrmTaskRepository } from './infrastructure/typeorm-task.repository.js';
import { TasksController } from './presentation/tasks.controller.js';

// Composition root of the module: binds ports (domain) to adapters (infrastructure).
@Module({
  imports: [TypeOrmModule.forFeature([TaskOrmEntity])],
  controllers: [TasksController],
  providers: [
    CreateTask,
    ListTasks,
    GetTask,
    UpdateTask,
    DeleteTask,
    { provide: TaskRepository, useClass: TypeOrmTaskRepository },
    { provide: Clock, useClass: SystemClock },
    { provide: IdGenerator, useClass: UuidGenerator },
  ],
})
export class TasksModule {}
