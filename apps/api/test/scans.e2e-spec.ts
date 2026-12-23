import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/prisma/prisma.service';
import type { ScanDto, TargetDto } from '@security-check/shared';

describe('Scans (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const createdTargetIds: string[] = [];

  beforeAll(async () => {
    process.env.SCAN_STUB_STEP_MS = '30';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    if (createdTargetIds.length > 0) {
      await prisma.target.deleteMany({
        where: { id: { in: createdTargetIds } },
      });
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
    createdTargetIds.push(target.id);
    return target;
  }

  async function waitForScan(id: string, status: ScanDto['status']) {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const response = await request(app.getHttpServer())
        .get(`/scans/${id}`)
        .expect(200);
      const scan = response.body as ScanDto;
      if (scan.status === status) {
        return scan;
      }
      await new Promise((resolve) => {
        setTimeout(resolve, 30);
      });
    }

    throw new Error(`Scan ${id} did not reach status ${status}`);
  }

  it('creates a queued scan and later completes with an empty stub result', async () => {
    const target = await createTarget(uniqueUrl('scan'));

    const created = await request(app.getHttpServer())
      .post('/scans')
      .send({ targetId: target.id })
      .expect(201);

    const scan = created.body as ScanDto;
    expect(scan.targetId).toBe(target.id);
    expect(scan.status).toBe('queued');
    expect(scan.summary).toBeNull();

    const completed = await waitForScan(scan.id, 'completed');
    expect(completed.summary).toEqual({ findingsCount: 0, stub: true });
    expect(completed.startedAt).toBeTruthy();
    expect(completed.finishedAt).toBeTruthy();

    const history = await request(app.getHttpServer())
      .get(`/targets/${target.id}/scans`)
      .expect(200);
    expect(
      (history.body as ScanDto[]).some((item) => item.id === scan.id),
    ).toBe(true);

    const listed = await request(app.getHttpServer()).get('/scans').expect(200);
    expect((listed.body as ScanDto[]).some((item) => item.id === scan.id)).toBe(
      true,
    );
  });

  it('rejects a scan for a missing target', async () => {
    await request(app.getHttpServer())
      .post('/scans')
      .send({ targetId: 'missing-target' })
      .expect(404);
  });

  it('rejects a scan for a soft-deleted target', async () => {
    const target = await createTarget(uniqueUrl('deleted-scan'));

    await request(app.getHttpServer())
      .delete(`/targets/${target.id}`)
      .expect(204);

    await request(app.getHttpServer())
      .post('/scans')
      .send({ targetId: target.id })
      .expect(404);

    await request(app.getHttpServer())
      .get(`/targets/${target.id}/scans`)
      .expect(404);
  });

  it('rejects a scan without a target id', async () => {
    const response = await request(app.getHttpServer())
      .post('/scans')
      .send({})
      .expect(400);

    expect(response.body).toMatchObject({ message: 'Cel jest wymagany' });
  });
});
