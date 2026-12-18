import request from 'supertest';
import { createApp } from '../../src/app';
import { closeTestDb, db, resetTestDb } from '../helpers/db';
import { DEMO, DEMO_PASSWORD, login, refreshCookie, setCookieHeader } from '../helpers/auth';

beforeAll(() => resetTestDb());
afterAll(closeTestDb);

const app = createApp();
const post = (path: string) => request(app).post(`/api/v1/auth${path}`);

describe('POST /auth/register', () => {
  it('registers a client, returns an access token and sets a hardened refresh cookie', async () => {
    const res = await post('/register').send({
      email: 'new.client@example.com',
      password: 'Passw0rd!',
      fullName: 'New Client',
      role: 'client',
    });
    expect(res.status).toBe(201);
    expect(res.body.data.accessToken).toEqual(expect.any(String));
    expect(res.body.data.user).toMatchObject({ email: 'new.client@example.com', role: 'client', freelancerSlug: null });
    expect(res.body.data.user.permissions).toContain('review:create');
    const cookie = setCookieHeader(res);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Strict/i);
    expect(cookie).toMatch(/Path=\/api\/v1\/auth/);
  });

  it('requires a title and category for freelancers', async () => {
    const res = await post('/register').send({
      email: 'f1@example.com',
      password: 'Passw0rd!',
      fullName: 'Freelancer One',
      role: 'freelancer',
    });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.error.details)).toEqual(expect.arrayContaining(['body.title', 'body.categoryId']));
  });

  it('creates a public profile for a new freelancer', async () => {
    const category = await db('categories').where({ slug: 'design' }).first();
    const res = await post('/register').send({
      email: 'abebe.two@example.com',
      password: 'Passw0rd!',
      fullName: 'Abebe Kebede',
      role: 'freelancer',
      title: 'Illustrator',
      categoryId: category.id,
    });
    expect(res.status).toBe(201);
    // "abebe-kebede" is taken by the seed, so the slug gets a suffix.
    expect(res.body.data.user.freelancerSlug).toBe('abebe-kebede-2');
    const profile = await request(app).get('/api/v1/freelancers/abebe-kebede-2');
    expect(profile.status).toBe(200);
    expect(profile.body.data.title).toBe('Illustrator');
  });

  it('rejects an unknown category', async () => {
    const res = await post('/register').send({
      email: 'f2@example.com',
      password: 'Passw0rd!',
      fullName: 'Freelancer Two',
      role: 'freelancer',
      title: 'Writer',
      categoryId: 9999,
    });
    expect(res.status).toBe(400);
  });

  it('refuses to create admins', async () => {
    const res = await post('/register').send({
      email: 'sneaky@example.com',
      password: 'Passw0rd!',
      fullName: 'Sneaky',
      role: 'admin',
    });
    expect(res.status).toBe(400);
  });

  it('treats an existing email in different case as taken', async () => {
    const res = await post('/register').send({
      email: 'Client@Demo.Example.com',
      password: 'Passw0rd!',
      fullName: 'Dup',
      role: 'client',
    });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFLICT');
  });

  it('rejects a password without a digit', async () => {
    const res = await post('/register').send({ email: 'weak@example.com', password: 'abcdefgh', fullName: 'Weak', role: 'client' });
    expect(res.status).toBe(400);
    expect(res.body.error.details['body.password']).toBeDefined();
  });
});

describe('POST /auth/login and GET /auth/me', () => {
  it('logs in a demo account and returns its permissions from /me', async () => {
    const { token } = await login(app, DEMO.freelancer);
    const me = await request(app).get('/api/v1/auth/me').set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(200);
    expect(me.body.data).toMatchObject({ role: 'freelancer', freelancerSlug: 'abebe-kebede' });
    expect(me.body.data.permissions).toEqual(['profile:update:own', 'service:manage:own']);
    expect(me.headers['cache-control']).toBe('no-store');
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    const wrong = await post('/login').send({ email: DEMO.client, password: 'Wrong1234' });
    const unknown = await post('/login').send({ email: 'ghost@example.com', password: 'Wrong1234' });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body).toEqual(unknown.body);
    expect(wrong.body.error.message).toBe('Invalid email or password');
  });

  it('requires a token for /me', async () => {
    expect((await request(app).get('/api/v1/auth/me')).status).toBe(401);
  });
});

describe('POST /auth/refresh', () => {
  it('rotates the refresh token and detects reuse of an old one', async () => {
    const { cookie: first } = await login(app, DEMO.client);

    const rotated = await post('/refresh').set('Cookie', first);
    expect(rotated.status).toBe(200);
    expect(rotated.body.data.accessToken).toEqual(expect.any(String));
    const second = refreshCookie(rotated)!;
    expect(second).not.toBe(first);

    // Replaying the first (already rotated) token signals theft: the whole family is revoked.
    const replay = await post('/refresh').set('Cookie', first);
    expect(replay.status).toBe(401);
    const afterReplay = await post('/refresh').set('Cookie', second);
    expect(afterReplay.status).toBe(401);
  });

  it('answers 401 without a cookie', async () => {
    expect((await post('/refresh')).status).toBe(401);
  });

  it('rejects refresh for a deactivated user and clears the cookie', async () => {
    const { cookie } = await login(app, 'mikias.tefera@demo.example.com');
    await db('users').where({ email: 'mikias.tefera@demo.example.com' }).update({ is_active: false });
    const res = await post('/refresh').set('Cookie', cookie);
    expect(res.status).toBe(401);
    expect(setCookieHeader(res)).toMatch(/rt=;/);
  });

  it('blocks cross-site origins', async () => {
    const { cookie } = await login(app, DEMO.admin);
    const res = await post('/refresh').set('Cookie', cookie).set('Origin', 'https://evil.test');
    expect(res.status).toBe(403);
  });
});

describe('POST /auth/logout', () => {
  it('revokes the session and clears the cookie', async () => {
    const { cookie } = await login(app, DEMO.admin);
    const res = await post('/logout').set('Cookie', cookie);
    expect(res.status).toBe(204);
    expect(setCookieHeader(res)).toMatch(/rt=;/);
    expect((await post('/refresh').set('Cookie', cookie)).status).toBe(401);
  });
});

describe('login rate limiting', () => {
  it('answers 429 after 10 attempts for the same email', async () => {
    const attempt = () => post('/login').send({ email: 'target@example.com', password: DEMO_PASSWORD });
    for (let i = 0; i < 10; i++) expect((await attempt()).status).toBe(401);
    const blocked = await attempt();
    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('RATE_LIMITED');
  });
});
