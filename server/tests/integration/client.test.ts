import request from 'supertest';
import { createApp } from '../../src/app';
import { DEMO, login } from '../helpers/auth';
import { closeTestDb, db, resetTestDb } from '../helpers/db';

const app = createApp();
let clientToken: string;
let freelancerToken: string;
let abebeId: string;
let selamId: string;

beforeAll(async () => {
  await resetTestDb();
  clientToken = (await login(app, DEMO.client)).token;
  freelancerToken = (await login(app, DEMO.freelancer)).token;
  abebeId = (await db('freelancers').where({ slug: 'abebe-kebede' }).first()).id;
  selamId = (await db('freelancers').where({ slug: 'selamawit-girma' }).first()).id;
});
afterAll(closeTestDb);

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

describe('saved freelancers', () => {
  it('saves, lists and unsaves idempotently', async () => {
    expect((await request(app).put(`/api/v1/me/saved/${abebeId}`).set(auth(clientToken))).status).toBe(204);
    expect((await request(app).put(`/api/v1/me/saved/${abebeId}`).set(auth(clientToken))).status).toBe(204);

    const listed = await request(app).get('/api/v1/me/saved').set(auth(clientToken));
    expect(listed.status).toBe(200);
    expect(listed.headers['cache-control']).toBe('no-store');
    expect(listed.body.data.map((f: { slug: string }) => f.slug)).toEqual(['abebe-kebede']);

    expect((await request(app).delete(`/api/v1/me/saved/${abebeId}`).set(auth(clientToken))).status).toBe(204);
    expect((await request(app).delete(`/api/v1/me/saved/${abebeId}`).set(auth(clientToken))).status).toBe(204);
    expect((await request(app).get('/api/v1/me/saved').set(auth(clientToken))).body.data).toEqual([]);
  });

  it('drops a saved freelancer from the list once hidden', async () => {
    await request(app).put(`/api/v1/me/saved/${selamId}`).set(auth(clientToken));
    await db('freelancers').where({ id: selamId }).update({ is_hidden: true });
    const listed = await request(app).get('/api/v1/me/saved').set(auth(clientToken));
    expect(listed.body.data).toEqual([]);
    expect((await request(app).put(`/api/v1/me/saved/${selamId}`).set(auth(clientToken))).status).toBe(404);
  });

  it('rejects a malformed id', async () => {
    expect((await request(app).put('/api/v1/me/saved/not-a-uuid').set(auth(clientToken))).status).toBe(400);
  });

  it('is forbidden for freelancers and requires login', async () => {
    expect((await request(app).get('/api/v1/me/saved').set(auth(freelancerToken))).status).toBe(403);
    expect((await request(app).get('/api/v1/me/saved')).status).toBe(401);
  });
});

describe('reviews', () => {
  const review = { rating: 4, comment: 'Clear communication and solid delivery.' };

  it('lets a client review once and updates the profile summary', async () => {
    const before = (await request(app).get('/api/v1/freelancers/dawit-tadesse')).body.data.reviewCount;
    const created = await request(app).post('/api/v1/freelancers/dawit-tadesse/reviews').set(auth(clientToken)).send(review);
    expect(created.status).toBe(201);
    expect(created.body.data).toMatchObject({ rating: 4, reviewer: { fullName: 'Hana Desta' } });

    const after = (await request(app).get('/api/v1/freelancers/dawit-tadesse')).body.data.reviewCount;
    expect(after).toBe(before + 1);

    const dup = await request(app).post('/api/v1/freelancers/dawit-tadesse/reviews').set(auth(clientToken)).send(review);
    expect(dup.status).toBe(409);
  });

  it('cannot review a hidden freelancer', async () => {
    const res = await request(app).post('/api/v1/freelancers/selamawit-girma/reviews').set(auth(clientToken)).send(review);
    expect(res.status).toBe(404);
  });

  it('validates rating and comment', async () => {
    const res = await request(app)
      .post('/api/v1/freelancers/kidus-haile/reviews')
      .set(auth(clientToken))
      .send({ rating: 6, comment: 'short' });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.error.details)).toEqual(expect.arrayContaining(['body.rating', 'body.comment']));
  });

  it('is forbidden for freelancers', async () => {
    const res = await request(app).post('/api/v1/freelancers/kidus-haile/reviews').set(auth(freelancerToken)).send(review);
    expect(res.status).toBe(403);
  });
});
