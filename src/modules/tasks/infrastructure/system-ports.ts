import { randomUUID } from 'node:crypto';
import { Clock, IdGenerator } from '../domain/task.repository.js';

export class SystemClock extends Clock {
  now(): Date {
    return new Date();
  }
}

export class UuidGenerator extends IdGenerator {
  next(): string {
    return randomUUID();
  }
}
