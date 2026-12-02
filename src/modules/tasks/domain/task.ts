export const TASK_STATUSES = ['pending', 'in_progress', 'done'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export interface TaskProps {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  createdAt: Date;
  updatedAt: Date;
}

export class InvalidTaskError extends Error {}

/** Domain entity: no framework or ORM dependencies. */
export class Task {
  private constructor(private props: TaskProps) {}

  static create(input: {
    id: string;
    title: string;
    description?: string | null;
    now: Date;
  }): Task {
    Task.assertTitle(input.title);
    return new Task({
      id: input.id,
      title: input.title.trim(),
      description: input.description ?? null,
      status: 'pending',
      createdAt: input.now,
      updatedAt: input.now,
    });
  }

  static restore(props: TaskProps): Task {
    return new Task({ ...props });
  }

  update(
    changes: { title?: string; description?: string | null; status?: TaskStatus },
    now: Date,
  ): void {
    if (changes.title !== undefined) {
      Task.assertTitle(changes.title);
      this.props.title = changes.title.trim();
    }
    if (changes.description !== undefined) this.props.description = changes.description;
    if (changes.status !== undefined) this.props.status = changes.status;
    this.props.updatedAt = now;
  }

  toPrimitives(): TaskProps {
    return { ...this.props };
  }

  get id(): string {
    return this.props.id;
  }

  private static assertTitle(title: string): void {
    if (title.trim().length === 0) throw new InvalidTaskError('title must not be empty');
  }
}

export class TaskNotFoundError extends Error {
  constructor(id: string) {
    super(`Task ${id} not found`);
  }
}
