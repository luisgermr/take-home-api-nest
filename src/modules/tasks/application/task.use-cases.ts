import { Injectable } from '@nestjs/common';
import { Task, TaskNotFoundError, type TaskProps, type TaskStatus } from '../domain/task.js';
import { Clock, IdGenerator, TaskRepository, type Page } from '../domain/task.repository.js';

export interface TaskChanges {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
}

@Injectable()
export class CreateTask {
  constructor(
    private readonly repo: TaskRepository,
    private readonly clock: Clock,
    private readonly ids: IdGenerator,
  ) {}

  async execute(input: { title: string; description?: string | null }): Promise<TaskProps> {
    const task = Task.create({ ...input, id: this.ids.next(), now: this.clock.now() });
    await this.repo.save(task);
    return task.toPrimitives();
  }
}

@Injectable()
export class ListTasks {
  constructor(private readonly repo: TaskRepository) {}

  async execute(limit: number, offset: number): Promise<Page<TaskProps>> {
    const page = await this.repo.findPage(limit, offset);
    return { items: page.items.map((t) => t.toPrimitives()), total: page.total };
  }
}

@Injectable()
export class GetTask {
  constructor(private readonly repo: TaskRepository) {}

  async execute(id: string): Promise<TaskProps> {
    const task = await this.repo.findById(id);
    if (!task) throw new TaskNotFoundError(id);
    return task.toPrimitives();
  }
}

@Injectable()
export class UpdateTask {
  constructor(
    private readonly repo: TaskRepository,
    private readonly clock: Clock,
  ) {}

  async execute(id: string, changes: TaskChanges): Promise<TaskProps> {
    const task = await this.repo.findById(id);
    if (!task) throw new TaskNotFoundError(id);
    task.update(changes, this.clock.now());
    await this.repo.save(task);
    return task.toPrimitives();
  }
}

@Injectable()
export class DeleteTask {
  constructor(private readonly repo: TaskRepository) {}

  async execute(id: string): Promise<void> {
    const deleted = await this.repo.delete(id);
    if (!deleted) throw new TaskNotFoundError(id);
  }
}
