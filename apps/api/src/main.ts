import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  // Security
  app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }));
  app.use(cookieParser());

  // CORS
  app.enableCors({
    origin: [
      process.env.FRONTEND_URL || 'http://localhost:3000',
      'https://bunk24.com',
      'https://www.bunk24.com',
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Global prefix
  app.setGlobalPrefix('api/v1', { exclude: ['health', 'sitemap.xml', 'robots.txt'] });

  // Swagger
  if (process.env.NODE_ENV !== 'production') {
    const config = new DocumentBuilder()
      .setTitle('Bunk24 Gallery API')
      .setDescription('REST API for the Bunk24 Art Gallery platform')
      .setVersion('1.0')
      .addCookieAuth('access_token')
      .addTag('auth', 'Authentication')
      .addTag('artists', 'Artist management')
      .addTag('artworks', 'Artwork catalog')
      .addTag('collections', 'Collections')
      .addTag('checkout', 'Checkout & orders')
      .addTag('inquiries', 'Collector inquiries')
      .addTag('signals', 'Customer signals')
      .addTag('printify', 'Printify sync')
      .addTag('admin', 'Admin endpoints')
      .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('api/docs', app, document);
  }

  const port = process.env.PORT || 4000;
  await app.listen(port);
  console.log(`🎨 Bunk24 API running on http://localhost:${port}`);
  console.log(`📋 CHECKOUT_MODE: ${process.env.CHECKOUT_MODE || 'simulated'}`);
  if (process.env.NODE_ENV !== 'production') {
    console.log(`📚 Swagger docs: http://localhost:${port}/api/docs`);
  }
}

bootstrap();
