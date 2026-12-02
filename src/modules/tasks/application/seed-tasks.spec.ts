import { CreateTask, ListTasks } from './task.use-cases.js';
import { SAMPLE_TASKS, seedTasks } from './seed-tasks.js';

describe('seedTasks', () => {
  const setup = (total: number) => {
    const list = { execute: vi.fn().mockResolvedValue({ items: [], total }) };
    const create = { execute: vi.fn().mockResolvedValue({}) };
    return {
      list: list as unknown as ListTasks,
      create: create as unknown as CreateTask,
      spy: create,
    };
  };

  it('seeds an empty table through the CreateTask use case', async () => {
    const { list, create, spy } = setup(0);
    expect(await seedTasks(list, create)).toBe(SAMPLE_TASKS.length);
    expect(spy.execute).toHaveBeenCalledTimes(SAMPLE_TASKS.length);
  });

  it('is idempotent: does nothing when data already exists', async () => {
    const { list, create, spy } = setup(5);
    expect(await seedTasks(list, create)).toBe(0);
    expect(spy.execute).not.toHaveBeenCalled();
  });
});
