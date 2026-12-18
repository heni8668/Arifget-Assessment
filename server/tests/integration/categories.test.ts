import request from 'supertest';
import { createApp } from '../../src/app';
import { closeTestDb, db, resetTestDb } from '../helpers/db';

beforeAll(() => resetTestDb());
afterAll(closeTestDb);

describe('GET /api/v1/categories', () => {
  const app = createApp();

  it('lists all categories by name with numeric freelancer counts', async () => {
    const res = await request(app).get('/api/v1/categories');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(8);
    const names = res.body.data.map((c: { name: string }) => c.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    const dev = res.body.data.find((c: { slug: string }) => c.slug === 'development');
    expect(dev).toMatchObject({ name: 'Development & IT', icon: 'code', freelancerCount: 3 });
  });

  it('is publicly cacheable', async () => {
    const res = await request(app).get('/api/v1/categories');
    expect(res.headers['cache-control']).toBe('public, max-age=60, stale-while-revalidate=300');
  });

  it('does not count hidden freelancers', async () => {
    await db('freelancers').where({ slug: 'dawit-tadesse' }).update({ is_hidden: true });
    const res = await request(app).get('/api/v1/categories');
    const dev = res.body.data.find((c: { slug: string }) => c.slug === 'development');
    expect(dev.freelancerCount).toBe(2);
  });
});
