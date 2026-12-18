import request from 'supertest';
import { createApp } from '../../src/app';
import { DEMO, login } from '../helpers/auth';
import { closeTestDb, resetTestDb } from '../helpers/db';

const app = createApp({ allowedOrigins: ['http://localhost:5173'] });

beforeAll(() => resetTestDb());
afterAll(closeTestDb);

describe('HTTP hardening', () => {
  it('rejects bodies over 10kb with 413', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'a@b.co', password: 'x'.repeat(20_000) });
    expect(res.status).toBe(413);
    expect(res.body.error.code).toBe('PAYLOAD_TOO_LARGE');
  });

  it('sends security headers and hides the framework', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBeDefined();
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('compresses large responses', async () => {
    const res = await request(app).get('/api/v1/freelancers').set('Accept-Encoding', 'gzip');
    expect(res.headers['content-encoding']).toBe('gzip');
  });

  it('marks authenticated responses as not cacheable', async () => {
    const { token } = await login(app, DEMO.client);
    const res = await request(app).get('/api/v1/me/saved').set('Authorization', `Bearer ${token}`);
    expect(res.headers['cache-control']).toBe('no-store');
  });

  it('allows CORS only for allow-listed origins, with credentials', async () => {
    const ok = await request(app).get('/api/v1/health').set('Origin', 'http://localhost:5173');
    expect(ok.headers['access-control-allow-origin']).toBe('http://localhost:5173');
    expect(ok.headers['access-control-allow-credentials']).toBe('true');
    const evil = await request(app).get('/api/v1/health').set('Origin', 'https://evil.test');
    expect(evil.headers['access-control-allow-origin']).toBeUndefined();
  });

  it('answers malformed JSON with 400, not 500', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": ');
    expect(res.status).toBe(400);
  });
});
