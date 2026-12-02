import type { CreateTask, ListTasks } from './task.use-cases.js';

export const SAMPLE_TASKS = [
  { title: 'Read the challenge statement', description: 'List requirements and open questions' },
  { title: 'Design the API contract', description: 'Endpoints, status codes and error format' },
  { title: 'Write the README', description: 'Setup, decisions and trade-offs' },
];

/**
 * Idempotent demo data: only seeds an empty table, and goes through the CreateTask use case
 * so seeded rows obey the same domain rules as real ones.
 */
export async function seedTasks(list: ListTasks, create: CreateTask): Promise<number> {
  const { total } = await list.execute(1, 0);
  if (total > 0) return 0;
  for (const task of SAMPLE_TASKS) await create.execute(task);
  return SAMPLE_TASKS.length;
}
