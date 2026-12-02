import { PostgreSqlContainer, type StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';

// Integration: real HTTP stack + real PostgreSQL (Testcontainers, needs Docker).
describe('Tasks API (integration)', () => {
  let container: StartedPostgreSqlContainer;
  let app: INestApplication;

  beforeAll(async () => {
    container = await new PostgreSqlContainer('postgres:17-alpine').start();
    process.env.DATABASE_URL = container.getConnectionUri();
    process.env.LOG_LEVEL = 'silent';
    // Imported after DATABASE_URL is set: ConfigModule validates env at import time.
    const { AppModule } = await import('../src/app.module.js');
    const { setupApp } = await import('../src/setup-app.js');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = setupApp(moduleRef.createNestApplication());
    await app.init();
  }, 120_000);

  afterAll(async () => {
    await app?.close();
    await container?.stop();
  });

  const http = () => request(app.getHttpServer());

  it('runs the full CRUD lifecycle', async () => {
    const created = await http()
      .post('/api/v1/tasks')
      .send({ title: 'Integration', description: 'via HTTP' })
      .expect(201);
    expect(created.body).toMatchObject({ title: 'Integration', status: 'pending' });
    const id: string = created.body.id;

    await http().get(`/api/v1/tasks/${id}`).expect(200);

    const updated = await http().patch(`/api/v1/tasks/${id}`).send({ status: 'done' }).expect(200);
    expect(updated.body.status).toBe('done');

    const list = await http().get('/api/v1/tasks?limit=10').expect(200);
    expect(list.body.total).toBe(1);
    expect(list.body.items[0].id).toBe(id);

    await http().delete(`/api/v1/tasks/${id}`).expect(204);
    await http().get(`/api/v1/tasks/${id}`).expect(404);
  });

  it('rejects invalid payloads with 400', async () => {
    await http().post('/api/v1/tasks').send({ title: '' }).expect(400);
    await http().post('/api/v1/tasks').send({ title: 'x', extra: true }).expect(400);
    await http().patch('/api/v1/tasks/not-a-uuid').send({}).expect(400);
    await http().get('/api/v1/tasks?limit=1000').expect(400);
  });

  it('returns 422 for a whitespace-only title (domain rule)', async () => {
    await http().post('/api/v1/tasks').send({ title: '   ' }).expect(422);
  });

  it('returns RFC 9457 problem details with the request id', async () => {
    const res = await http()
      .get('/api/v1/tasks/00000000-0000-4000-8000-000000000000')
      .set('X-Request-Id', 'req-123')
      .expect(404);
    expect(res.headers['content-type']).toContain('application/problem+json');
    expect(res.headers['x-request-id']).toBe('req-123');
    expect(res.body).toMatchObject({
      type: 'about:blank',
      title: 'Not Found',
      status: 404,
      instance: '/api/v1/tasks/00000000-0000-4000-8000-000000000000',
      requestId: 'req-123',
    });

    const invalid = await http().post('/api/v1/tasks').send({ title: '' }).expect(400);
    expect(invalid.body.errors).toEqual(expect.arrayContaining([expect.stringContaining('title')]));
    expect(invalid.headers['x-request-id']).toBeTruthy(); // generated when not sent
  });

  it('exposes health and OpenAPI docs', async () => {
    await http().get('/api/health').expect(200, { status: 'ok', db: 'up' });
    const spec = await http().get('/docs-json').expect(200);
    expect(Object.keys(spec.body.paths)).toContain('/api/v1/tasks');
  });
});
