import { InvalidTaskError, Task, TaskNotFoundError } from '../domain/task.js';
import { Clock, IdGenerator, TaskRepository, type Page } from '../domain/task.repository.js';
import { CreateTask, DeleteTask, GetTask, ListTasks, UpdateTask } from './task.use-cases.js';

class InMemoryTaskRepository extends TaskRepository {
  readonly rows = new Map<string, Task>();
  async save(task: Task): Promise<void> {
    this.rows.set(task.id, Task.restore(task.toPrimitives()));
  }
  async findById(id: string): Promise<Task | null> {
    const t = this.rows.get(id);
    return t ? Task.restore(t.toPrimitives()) : null;
  }
  async findPage(limit: number, offset: number): Promise<Page<Task>> {
    const all = [...this.rows.values()];
    return { items: all.slice(offset, offset + limit), total: all.length };
  }
  async delete(id: string): Promise<boolean> {
    return this.rows.delete(id);
  }
}

class FixedClock extends Clock {
  constructor(public value: Date) {
    super();
  }
  now(): Date {
    return this.value;
  }
}

class SequentialIds extends IdGenerator {
  private n = 0;
  next(): string {
    return `id-${++this.n}`;
  }
}

describe('task use cases', () => {
  let repo: InMemoryTaskRepository;
  let clock: FixedClock;
  const t0 = new Date('2026-01-01T00:00:00Z');

  beforeEach(() => {
    repo = new InMemoryTaskRepository();
    clock = new FixedClock(t0);
  });

  it('creates a pending task with trimmed title', async () => {
    const created = await new CreateTask(repo, clock, new SequentialIds()).execute({
      title: '  Ship it  ',
    });
    expect(created).toEqual({
      id: 'id-1',
      title: 'Ship it',
      description: null,
      status: 'pending',
      createdAt: t0,
      updatedAt: t0,
    });
    expect(repo.rows.size).toBe(1);
  });

  it('rejects a blank title', async () => {
    await expect(
      new CreateTask(repo, clock, new SequentialIds()).execute({ title: '   ' }),
    ).rejects.toBeInstanceOf(InvalidTaskError);
  });

  it('updates status and bumps updatedAt', async () => {
    await new CreateTask(repo, clock, new SequentialIds()).execute({ title: 'A' });
    const t1 = new Date('2026-01-02T00:00:00Z');
    clock.value = t1;
    const updated = await new UpdateTask(repo, clock).execute('id-1', { status: 'done' });
    expect(updated.status).toBe('done');
    expect(updated.updatedAt).toEqual(t1);
    expect(updated.createdAt).toEqual(t0);
  });

  it('lists with pagination and total', async () => {
    const create = new CreateTask(repo, clock, new SequentialIds());
    for (const title of ['A', 'B', 'C']) await create.execute({ title });
    const page = await new ListTasks(repo).execute(2, 1);
    expect(page.total).toBe(3);
    expect(page.items.map((t) => t.title)).toEqual(['B', 'C']);
  });

  it.each([
    ['get', () => new GetTask(repo).execute('missing')],
    ['update', () => new UpdateTask(repo, clock).execute('missing', { title: 'x' })],
    ['delete', () => new DeleteTask(repo).execute('missing')],
  ])('%s throws TaskNotFoundError for unknown id', async (_name, run) => {
    await expect(run()).rejects.toBeInstanceOf(TaskNotFoundError);
  });
});
