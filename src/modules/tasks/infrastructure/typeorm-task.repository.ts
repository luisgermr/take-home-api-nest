import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { Task, type TaskStatus } from '../domain/task.js';
import { TaskRepository, type Page } from '../domain/task.repository.js';
import { TaskOrmEntity } from './task.orm-entity.js';

@Injectable()
export class TypeOrmTaskRepository extends TaskRepository {
  constructor(@InjectRepository(TaskOrmEntity) private readonly orm: Repository<TaskOrmEntity>) {
    super();
  }

  async save(task: Task): Promise<void> {
    await this.orm.save(this.orm.create(task.toPrimitives()));
  }

  async findById(id: string): Promise<Task | null> {
    const row = await this.orm.findOneBy({ id });
    return row ? toDomain(row) : null;
  }

  async findPage(limit: number, offset: number): Promise<Page<Task>> {
    const [rows, total] = await this.orm.findAndCount({
      order: { createdAt: 'DESC' },
      take: limit,
      skip: offset,
    });
    return { items: rows.map(toDomain), total };
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.orm.delete({ id });
    return (result.affected ?? 0) > 0;
  }
}

function toDomain(row: TaskOrmEntity): Task {
  return Task.restore({
    id: row.id,
    title: row.title,
    description: row.description,
    status: row.status as TaskStatus,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  });
}
