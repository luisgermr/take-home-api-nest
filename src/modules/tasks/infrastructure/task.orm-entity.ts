import { Column, Entity, PrimaryColumn } from 'typeorm';

// Explicit column types: no reliance on emitDecoratorMetadata (tsx/esbuild does not emit it).
// Timestamps are set by the domain, not by the database.
@Entity({ name: 'tasks' })
export class TaskOrmEntity {
  @PrimaryColumn({ type: 'uuid' })
  id: string;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 20 })
  status: string;

  @Column({ type: 'timestamptz', name: 'created_at' })
  createdAt: Date;

  @Column({ type: 'timestamptz', name: 'updated_at' })
  updatedAt: Date;
}
