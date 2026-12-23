import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';
import type { TargetDto } from '@security-check/shared';

describe('Targets (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const createdIds: string[] = [];

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    if (createdIds.length > 0) {
      await prisma.target.deleteMany({ where: { id: { in: createdIds } } });
    }
    await app.close();
  });

  function uniqueUrl(label: string) {
    return `https://${label}-${Date.now()}.example`;
  }

  async function createTarget(baseUrl: string) {
    const response = await request(app.getHttpServer())
      .post('/targets')
      .send({ baseUrl })
      .expect(201);

    const target = response.body as TargetDto;
    createdIds.push(target.id);
    return target;
  }

  it('creates a target from URL only and uses the DNS name', async () => {
    const baseUrl = uniqueUrl('shop');
    const target = await createTarget(baseUrl);

    expect(target.name).toBe(new URL(baseUrl).hostname);
    expect(target.baseUrl).toBe(baseUrl);
    expect(target.notes).toBeNull();

    const listed = await request(app.getHttpServer())
      .get('/targets')
      .expect(200);
    expect(
      (listed.body as TargetDto[]).some((item) => item.id === target.id),
    ).toBe(true);

    await request(app.getHttpServer()).get(`/targets/${target.id}`).expect(200);
  });

  it('updates name, URL and notes', async () => {
    const target = await createTarget(uniqueUrl('edit'));
    const nextUrl = uniqueUrl('edited');

    const updated = await request(app.getHttpServer())
      .put(`/targets/${target.id}`)
      .send({
        name: 'Sklep testowy',
        baseUrl: nextUrl,
        notes: 'staging przed releasem',
      })
      .expect(200);

    expect(updated.body).toMatchObject({
      id: target.id,
      name: 'Sklep testowy',
      baseUrl: nextUrl,
      notes: 'staging przed releasem',
    });
  });

  it('rejects a title longer than 80 characters', async () => {
    const target = await createTarget(uniqueUrl('title'));

    await request(app.getHttpServer())
      .put(`/targets/${target.id}`)
      .send({ name: 'a'.repeat(81) })
      .expect(400);
  });

  it('rejects a description longer than 150 characters', async () => {
    const target = await createTarget(uniqueUrl('notes'));

    await request(app.getHttpServer())
      .put(`/targets/${target.id}`)
      .send({ notes: 'a'.repeat(151) })
      .expect(400);
  });

  it('rejects a URL without http or https', async () => {
    await request(app.getHttpServer())
      .post('/targets')
      .send({ baseUrl: 'sklep.example' })
      .expect(400);
  });

  it('rejects a duplicate active URL', async () => {
    const baseUrl = uniqueUrl('dup');
    await createTarget(baseUrl);

    await request(app.getHttpServer())
      .post('/targets')
      .send({ baseUrl })
      .expect(409);
  });

  it('soft-deletes a target, hides it from the list and restores it on re-add', async () => {
    const baseUrl = uniqueUrl('soft');
    const target = await createTarget(baseUrl);

    await request(app.getHttpServer())
      .delete(`/targets/${target.id}`)
      .expect(204);
    await request(app.getHttpServer()).get(`/targets/${target.id}`).expect(404);

    const listed = await request(app.getHttpServer())
      .get('/targets')
      .expect(200);
    expect(
      (listed.body as TargetDto[]).some((item) => item.id === target.id),
    ).toBe(false);

    const stored = await prisma.target.findUnique({ where: { id: target.id } });
    expect(stored?.deletedAt).toBeTruthy();

    const restored = await request(app.getHttpServer())
      .post('/targets')
      .send({ baseUrl })
      .expect(201);

    expect(restored.body.id).toBe(target.id);
    expect(restored.body.baseUrl).toBe(baseUrl);

    const active = await prisma.target.findUnique({ where: { id: target.id } });
    expect(active?.deletedAt).toBeNull();
  });

  it('hard-deletes a target from the database', async () => {
    const target = await createTarget(uniqueUrl('hard'));

    await request(app.getHttpServer())
      .delete(`/targets/${target.id}/permanent`)
      .expect(204);

    const stored = await prisma.target.findUnique({ where: { id: target.id } });
    expect(stored).toBeNull();
    createdIds.splice(createdIds.indexOf(target.id), 1);
  });
});
