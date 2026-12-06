import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Bunk24 API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/health (GET) returns ok', () => {
    return request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect((res) => {
        expect(res.body.status).toBe('ok');
        expect(res.body.checkoutMode).toBeDefined();
      });
  });

  it('/api/v1/artists (GET) returns array', () => {
    return request(app.getHttpServer())
      .get('/api/v1/artists')
      .expect(200)
      .expect((res) => {
        expect(res.body.success).toBe(true);
      });
  });

  it('/api/v1/artworks (GET) parses pagination query parameters', () => {
    return request(app.getHttpServer())
      .get('/api/v1/artworks?page=1&limit=8')
      .expect(200)
      .expect((res) => {
        expect(res.body.page).toBe(1);
        expect(res.body.limit).toBe(8);
      });
  });

  it('/api/v1/checkout/validate-cart (POST) returns checkoutMode', () => {
    return request(app.getHttpServer())
      .post('/api/v1/checkout/validate-cart')
      .send({ items: [] })
      .expect(200)
      .expect((res) => {
        expect(res.body.data.checkoutMode).toBeDefined();
        expect(['simulated', 'live_test', 'live']).toContain(res.body.data.checkoutMode);
      });
  });

  it('/api/v1/auth/login (POST) rejects invalid credentials', () => {
    return request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .send({ email: 'wrong@example.com', password: 'wrongpass' })
      .expect(401);
  });

  it('/api/v1/artists/admin (POST) requires auth', () => {
    return request(app.getHttpServer())
      .post('/api/v1/artists/admin')
      .send({ slug: 'test', name: 'Test' })
      .expect(401);
  });
});
