import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTasks1764633600000 implements MigrationInterface {
  name = 'CreateTasks1764633600000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "tasks" (
        "id" uuid PRIMARY KEY,
        "title" varchar(200) NOT NULL,
        "description" text,
        "status" varchar(20) NOT NULL,
        "created_at" timestamptz NOT NULL,
        "updated_at" timestamptz NOT NULL
      )`);
    await queryRunner.query(`CREATE INDEX "idx_tasks_created_at" ON "tasks" ("created_at" DESC)`);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "tasks"`);
  }
}
