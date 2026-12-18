import express from 'express';
import request from 'supertest';
import { z } from 'zod';
import { createErrorHandler } from '../../src/middleware/errorHandler';
import { validate } from '../../src/middleware/validate';

function appWith() {
  const app = express();
  app.use(express.json());
  app.post(
    '/items/:id',
    validate({
      params: z.object({ id: z.coerce.number().int() }),
      query: z.object({ page: z.coerce.number().int().min(1).default(1) }),
      body: z.object({ name: z.string().min(2) }),
    }),
    (_req, res) => {
      res.json({ params: res.locals.params, query: res.locals.query, body: res.locals.body });
    },
  );
  app.use(createErrorHandler({ isProduction: true }));
  return app;
}

describe('validate middleware', () => {
  it('exposes parsed values and strips unknown keys', async () => {
    const res = await request(appWith()).post('/items/7').send({ name: 'Hana', role: 'admin' });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ params: { id: 7 }, query: { page: 1 }, body: { name: 'Hana' } });
  });

  it('answers 400 VALIDATION_ERROR with field details', async () => {
    const res = await request(appWith()).post('/items/x?page=0').send({ name: 'H' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(Object.keys(res.body.error.details)).toEqual(expect.arrayContaining(['params.id', 'query.page', 'body.name']));
  });
});
