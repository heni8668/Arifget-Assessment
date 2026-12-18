import express from 'express';
import request from 'supertest';
import { createApp } from '../../src/app';
import { db } from '../../src/config/db';

afterAll(async () => {
  await db.destroy();
});

describe('health and fallbacks', () => {
  const app = createApp();

  it('GET /api/v1/health reports ok with the database up', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: { status: 'ok', db: 'up' } });
  });

  it('unknown routes return the NOT_FOUND envelope', async () => {
    const res = await request(app).get('/api/v1/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('unexpected errors return INTERNAL without a stack in production', async () => {
    const boom = express.Router();
    boom.get('/boom', () => {
      throw new Error('kaboom');
    });
    const prodApp = createApp({ extraRoutes: boom, isProduction: true });

    const res = await request(prodApp).get('/api/v1/boom');
    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe('INTERNAL');
    expect(res.body.error.message).not.toContain('kaboom');
    expect(JSON.stringify(res.body)).not.toContain('stack');
  });
});
