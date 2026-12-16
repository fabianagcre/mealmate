import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { AppModule } from './app.module';
import { ApiErrorFilter } from './common/api-error';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.setGlobalPrefix('api/v1');
  app.useGlobalFilters(new ApiErrorFilter());
  app.enableCors({ origin: (process.env.CORS_ORIGIN ?? 'http://localhost:5173').split(',') });

  // En producción (Docker, Railway) la API también sirve la web compilada: una sola URL.
  const web = process.env.WEB_DIST ? resolve(process.env.WEB_DIST) : null;
  if (web && existsSync(join(web, 'index.html'))) {
    app.useStaticAssets(web, { index: false });
    app.use((req: { method: string; path: string }, res: { sendFile: (p: string) => void }, next: () => void) => {
      if (req.method === 'GET' && !req.path.startsWith('/api/')) return res.sendFile(join(web, 'index.html'));
      next();
    });
  }

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port, '0.0.0.0');
  console.log(`MealMate en el puerto ${port}${web ? ' (API y web)' : ' (API)'}`);
}

void bootstrap();
