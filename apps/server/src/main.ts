import 'reflect-metadata';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { Logger } from '@nestjs/common';
import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { DbErrorFilter } from './common/db-error.filter.js';
import { config } from './config.js';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bodyParser: false });
  const log = new Logger('Bootstrap');
  app.useBodyParser('json', { limit: '1mb' });
  app.setGlobalPrefix('api');
  app.useGlobalFilters(new DbErrorFilter(app.get(HttpAdapterHost).httpAdapter));
  app.enableShutdownHooks();
  app.set('trust proxy', 1); // behind Railway / Cloudflare
  // API responses are per-user (and admin data is sensitive): never let a proxy/CDN cache them.
  app.use('/api', (_req: unknown, res: { setHeader(k: string, v: string): void }, next: () => void) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });
  if (config.corsOrigin) app.enableCors({ origin: config.corsOrigin.split(',').map((s) => s.trim()) });
  // One service for game + API in production: serve the built client.
  if (existsSync(join(config.clientDist, 'index.html'))) {
    app.useStaticAssets(config.clientDist, { index: 'index.html', maxAge: config.isProd ? '1h' : 0 });
    log.log(`Serving client from ${config.clientDist}`);
  }
  await app.listen(config.port, '0.0.0.0');
  log.log(`Thiên Mệnh Vô Danh server on http://localhost:${config.port} (api: /api)`);
}

void bootstrap();
