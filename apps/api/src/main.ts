import './load-env';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { setupOpenApi } from './openapi/setup-openapi';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();
  app.enableCors({
    origin: ['http://localhost:5173'],
  });
  setupOpenApi(app);
  await app.listen(process.env.PORT ?? 3001);
}
void bootstrap();
