import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import helmet from '@fastify/helmet';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { AppModule } from './app.module';
import { setupOpenApi } from './openapi/openapi.setup';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(AppModule, new FastifyAdapter());
  const cfg = app.get('ConfigService').get('corsOrigins');
  await app.register(helmet as any);
  await app.register(cors as any, { origin: cfg.includes('*') ? true : cfg });
  await app.register(rateLimit as any, { max: 120, timeWindow: '1 minute' });
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new HttpExceptionFilter());
  setupOpenApi(app);
  await app.listen(app.get('ConfigService').get('PORT'), '0.0.0.0');
}
bootstrap();
