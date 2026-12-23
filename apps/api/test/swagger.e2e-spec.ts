import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { setupOpenApi } from './../src/openapi/setup-openapi';

describe('OpenAPI (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    setupOpenApi(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('serves Swagger UI', async () => {
    const response = await request(app.getHttpServer())
      .get('/docs')
      .expect(200);
    expect(response.text).toContain('Security Check API');
    expect(response.text).toContain('swagger-ui');
  });

  it('exposes the current API paths in the OpenAPI document', async () => {
    const response = await request(app.getHttpServer())
      .get('/docs-json')
      .expect(200);

    expect(response.body.info.title).toBe('Security Check API');
    expect(response.body.paths['/health']).toBeDefined();
    expect(response.body.paths['/targets']).toBeDefined();
    expect(response.body.paths['/targets/{id}']).toBeDefined();
    expect(response.body.paths['/scans']).toBeDefined();
    expect(response.body.paths['/scans/{id}']).toBeDefined();
    expect(response.body.paths['/targets/{targetId}/scans']).toBeDefined();
    expect(
      response.body.paths['/targets'].post.requestBody.content[
        'application/json'
      ].schema,
    ).toBeDefined();
    expect(
      response.body.paths['/scans'].post.requestBody.content['application/json']
        .schema,
    ).toBeDefined();
  });
});
