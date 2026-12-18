import request from 'supertest';
import { createApp } from '../../src/app';
import { DEMO, login } from '../helpers/auth';
import { closeTestDb, db, resetTestDb } from '../helpers/db';

const app = createApp();
let admin: string;
let client: string;

beforeAll(async () => {
  await resetTestDb();
  admin = (await login(app, DEMO.admin)).token;
  client = (await login(app, DEMO.client)).token;
});
afterAll(closeTestDb);

const as = (token: string) => ({ Authorization: `Bearer ${token}` });

describe('admin categories', () => {
  let createdId: number;

  it('creates a category that appears publicly', async () => {
    const res = await request(app)
      .post('/api/v1/admin/categories')
      .set(as(admin))
      .send({ name: 'Music & Audio', description: 'Voice-over, mixing and jingles', icon: 'music' });
    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({ slug: 'music-audio', freelancerCount: 0 });
    createdId = res.body.data.id;
    const pub = await request(app).get('/api/v1/categories');
    expect(pub.body.data.map((c: { slug: string }) => c.slug)).toContain('music-audio');
  });

  it('rejects a duplicate name', async () => {
    const res = await request(app)
      .post('/api/v1/admin/categories')
      .set(as(admin))
      .send({ name: 'Music & Audio', description: 'Again', icon: 'music' });
    expect(res.status).toBe(409);
  });

  it('updates a category but keeps its slug', async () => {
    const res = await request(app).patch(`/api/v1/admin/categories/${createdId}`).set(as(admin)).send({ name: 'Music' });
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ name: 'Music', slug: 'music-audio' });
  });

  it('refuses to delete a category that still has freelancers', async () => {
    const dev = await db('categories').where({ slug: 'development' }).first();
    const res = await request(app).delete(`/api/v1/admin/categories/${dev.id}`).set(as(admin));
    expect(res.status).toBe(409);
  });

  it('deletes an empty category, then 404s', async () => {
    expect((await request(app).delete(`/api/v1/admin/categories/${createdId}`).set(as(admin))).status).toBe(204);
    expect((await request(app).delete(`/api/v1/admin/categories/${createdId}`).set(as(admin))).status).toBe(404);
  });
});

describe('admin moderation', () => {
  it('lists freelancers including hidden ones', async () => {
    await db('freelancers').where({ slug: 'liya-mulugeta' }).update({ is_hidden: true });
    const res = await request(app).get('/api/v1/admin/freelancers?limit=50').set(as(admin));
    expect(res.status).toBe(200);
    expect(res.body.meta.total).toBe(12);
    const liya = res.body.data.find((f: { slug: string }) => f.slug === 'liya-mulugeta');
    expect(liya.isHidden).toBe(true);
  });

  it('hides and unhides a freelancer', async () => {
    const yonas = await db('freelancers').where({ slug: 'yonas-bekele' }).first();
    const hide = await request(app).patch(`/api/v1/admin/freelancers/${yonas.id}`).set(as(admin)).send({ isHidden: true });
    expect(hide.status).toBe(200);
    expect(hide.body.data).toEqual({ id: yonas.id, isHidden: true });

    expect((await request(app).get('/api/v1/freelancers/yonas-bekele')).status).toBe(404);
    const asAdmin = await request(app).get('/api/v1/freelancers/yonas-bekele').set(as(admin));
    expect(asAdmin.status).toBe(200);
    expect(asAdmin.body.data.isHidden).toBe(true);
    expect(asAdmin.headers['cache-control']).toBe('no-store');

    await request(app).patch(`/api/v1/admin/freelancers/${yonas.id}`).set(as(admin)).send({ isHidden: false });
    expect((await request(app).get('/api/v1/freelancers/yonas-bekele')).status).toBe(200);
  });

  it('removes a review', async () => {
    const before = (await request(app).get('/api/v1/freelancers/abebe-kebede')).body.data;
    const res = await request(app).delete(`/api/v1/admin/reviews/${before.reviews[0].id}`).set(as(admin));
    expect(res.status).toBe(204);
    const after = (await request(app).get('/api/v1/freelancers/abebe-kebede')).body.data;
    expect(after.reviewCount).toBe(before.reviewCount - 1);
    expect((await request(app).delete(`/api/v1/admin/reviews/${before.reviews[0].id}`).set(as(admin))).status).toBe(404);
  });

  it('is forbidden for clients', async () => {
    expect((await request(app).get('/api/v1/admin/freelancers').set(as(client))).status).toBe(403);
  });
});
