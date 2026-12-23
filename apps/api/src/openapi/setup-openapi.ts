import type { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function setupOpenApi(app: INestApplication) {
  const config = new DocumentBuilder()
    .setTitle('Security Check API')
    .setDescription(
      'API panelu do sprawdzania bezpieczeństwa aplikacji. Dokument opisuje aktualne endpointy i pozwala je wywołać.',
    )
    .setVersion('0.1.0')
    .addTag('health', 'Stan zaplecza i bazy')
    .addTag('targets', 'Cele do sprawdzenia')
    .addTag('scans', 'Zlecanie skanów i historia')
    .build();

  const documentFactory = () => SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('docs', app, documentFactory, {
    customSiteTitle: 'Security Check API',
    jsonDocumentUrl: 'docs-json',
  });
}
