import type { Task } from './task.js';

export interface Page<T> {
  items: T[];
  total: number;
}

/** Persistence port. Infrastructure implements it; the application depends only on this. */
export abstract class TaskRepository {
  abstract save(task: Task): Promise<void>;
  abstract findById(id: string): Promise<Task | null>;
  abstract findPage(limit: number, offset: number): Promise<Page<Task>>;
  abstract delete(id: string): Promise<boolean>;
}

/** Ports for non-deterministic inputs, so use cases are testable. */
export abstract class Clock {
  abstract now(): Date;
}

export abstract class IdGenerator {
  abstract next(): string;
}
