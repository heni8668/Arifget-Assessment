import request from 'supertest';
import { createApp } from '../../src/app';
import { DEMO, login } from '../helpers/auth';
import { closeTestDb, resetTestDb } from '../helpers/db';

const app = createApp();
let abebe: string; // demo freelancer, owns abebe-kebede
let selam: string; // another freelancer
let client: string;

beforeAll(async () => {
  await resetTestDb();
  abebe = (await login(app, DEMO.freelancer)).token;
  selam = (await login(app, 'selamawit.girma@demo.example.com')).token;
  client = (await login(app, DEMO.client)).token;
});
afterAll(closeTestDb);

const as = (token: string) => ({ Authorization: `Bearer ${token}` });

describe('GET/PATCH /me/profile', () => {
  it('returns the caller’s own profile', async () => {
    const res = await request(app).get('/api/v1/me/profile').set(as(abebe));
    expect(res.status).toBe(200);
    expect(res.body.data.slug).toBe('abebe-kebede');
  });

  it('updates fields, and the new bio becomes searchable', async () => {
    const res = await request(app)
      .patch('/api/v1/me/profile')
      .set(as(abebe))
      .send({ bio: 'Also an amateur zymurgy enthusiast.', hourlyRate: 1750, isAvailable: false });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ hourlyRate: 1750, isAvailable: false });

    const search = await request(app).get('/api/v1/freelancers?q=zymurgy');
    expect(search.body.data.map((f: { slug: string }) => f.slug)).toEqual(['abebe-kebede']);
  });

  it('rejects an unknown category and an out-of-range rate', async () => {
    const res = await request(app).patch('/api/v1/me/profile').set(as(abebe)).send({ categoryId: 9999 });
    expect(res.status).toBe(400);
    const rate = await request(app).patch('/api/v1/me/profile').set(as(abebe)).send({ hourlyRate: 10 });
    expect(rate.status).toBe(400);
  });

  it('rejects a non-https avatar URL', async () => {
    const res = await request(app).patch('/api/v1/me/profile').set(as(abebe)).send({ avatarUrl: 'javascript:alert(1)' });
    expect(res.status).toBe(400);
  });

  it('is forbidden for clients', async () => {
    expect((await request(app).patch('/api/v1/me/profile').set(as(client)).send({ bio: 'x' })).status).toBe(403);
  });
});

describe('PUT /me/profile/skills', () => {
  it('replaces skills, removing case-insensitive duplicates', async () => {
    const res = await request(app).put('/api/v1/me/profile/skills').set(as(abebe)).send({ skills: ['Go', 'go', 'Rust'] });
    expect(res.status).toBe(200);
    expect(res.body.data.skills).toEqual(['Go', 'Rust']);
  });

  it('rejects more than 15 skills', async () => {
    const skills = Array.from({ length: 16 }, (_, i) => `Skill ${i}`);
    const res = await request(app).put('/api/v1/me/profile/skills').set(as(abebe)).send({ skills });
    expect(res.status).toBe(400);
  });
});

describe('services', () => {
  const service = { title: 'Landing page', description: 'A fast, responsive landing page.', price: 12000, deliveryDays: 5 };
  let selamServiceId: string;

  it('creates services up to the limit of 6', async () => {
    // abebe-kebede is seeded with 3 services
    for (let i = 0; i < 3; i++) {
      const res = await request(app).post('/api/v1/me/services').set(as(abebe)).send({ ...service, title: `Service ${i}` });
      expect(res.status).toBe(201);
      expect(res.body.data).toMatchObject({ price: 12000, deliveryDays: 5 });
    }
    const seventh = await request(app).post('/api/v1/me/services').set(as(abebe)).send(service);
    expect(seventh.status).toBe(409);
  });

  it('lets the owner edit and delete a service', async () => {
    const created = await request(app).post('/api/v1/me/services').set(as(selam)).send(service);
    selamServiceId = created.body.data.id;
    const edited = await request(app).patch(`/api/v1/me/services/${selamServiceId}`).set(as(selam)).send({ price: 15000 });
    expect(edited.status).toBe(200);
    expect(edited.body.data.price).toBe(15000);
  });

  it('hides other people’s services behind 404', async () => {
    const patch = await request(app).patch(`/api/v1/me/services/${selamServiceId}`).set(as(abebe)).send({ price: 500 });
    expect(patch.status).toBe(404);
    const del = await request(app).delete(`/api/v1/me/services/${selamServiceId}`).set(as(abebe));
    expect(del.status).toBe(404);

    const profile = await request(app).get('/api/v1/me/profile').set(as(selam));
    const mine = profile.body.data.services.find((s: { id: string }) => s.id === selamServiceId);
    expect(mine.price).toBe(15000);
  });

  it('deletes the owner’s service', async () => {
    expect((await request(app).delete(`/api/v1/me/services/${selamServiceId}`).set(as(selam))).status).toBe(204);
  });
});
