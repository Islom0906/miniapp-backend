import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import {DocumentBuilder, SwaggerModule} from "@nestjs/swagger";
import {ValidationPipe} from "@nestjs/common";
import { MongooseCastErrorFilter } from './common/filters/mongoose-cast-error.filter';
import * as dns from 'dns';

// Ensure IPv4 is prioritized to avoid Telegram API IPv6 unreachable/timeout issues
dns.setDefaultResultOrder('ipv4first');

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableCors();
  app.useGlobalPipes(
      new ValidationPipe({
          whitelist: true,
          forbidNonWhitelisted: true,
          transform: true, // querylarni avtomatik stringga aylantiradi
          transformOptions: {
              enableImplicitConversion: true,
          },
      })
  );
  app.useGlobalFilters(new MongooseCastErrorFilter());
  if (process.env.NODE_ENV === 'development') {
    const config = new DocumentBuilder()
        .setTitle('API Base')
        .setDescription('Root API configuration')
        .setVersion('1.0.0')
        .addBearerAuth()
        .build();
    const baseDocument = SwaggerModule.createDocument(app, config);

    // Helper to filter paths and tags
    const filterPaths = (doc: any, title: string, description: string, predicate: (path: string) => boolean) => {
      const cloned = JSON.parse(JSON.stringify(doc));
      cloned.info = {
        title,
        description,
        version: doc.info.version || '1.0.0',
      };
      cloned.paths = {};
      const usedTags = new Set<string>();

      for (const [path, value] of Object.entries(doc.paths)) {
        if (predicate(path)) {
          cloned.paths[path] = value;
          const operations = value as any;
          for (const method of Object.keys(operations)) {
            const op = operations[method];
            if (op && Array.isArray(op.tags)) {
              op.tags.forEach((tag: string) => usedTags.add(tag));
            }
          }
        }
      }

      if (Array.isArray(cloned.tags)) {
        cloned.tags = cloned.tags.filter((t: any) => usedTags.has(t.name));
      }
      return cloned;
    };

    // 1. Super Admin Document
    const superAdminDocument = filterPaths(
      baseDocument,
      'Super Admin API',
      'API documentation for Super Admin operations',
      (path) => path.includes('/super-admin')
    );
    SwaggerModule.setup('api/swagger/super-admin', app, superAdminDocument);

    // 2. Tenant Admin Document
    const tenantAdminDocument = filterPaths(
      baseDocument,
      'Tenant Admin API',
      'API documentation for Tenant/Store administration operations',
      (path) => !path.includes('/super-admin') && !path.includes('/v1/store')
    );
    SwaggerModule.setup('api/swagger/tenant-admin', app, tenantAdminDocument);

    // 3. Storefront Document
    const storeDocument = filterPaths(
      baseDocument,
      'Storefront API',
      'API documentation for Telegram Mini App storefront operations',
      (path) => path.includes('/v1/store')
    );
    SwaggerModule.setup('api/swagger/store', app, storeDocument);
  }
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
