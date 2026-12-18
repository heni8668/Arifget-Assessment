import request from 'supertest';
import { createApp } from '../../src/app';
import { closeTestDb, db, resetTestDb } from '../helpers/db';

beforeAll(() => resetTestDb());
afterAll(closeTestDb);

const app = createApp();
const list = (query = '') => request(app).get(`/api/v1/freelancers${query}`);
const slugs = (body: { data: { slug: string }[] }) => body.data.map((f) => f.slug);

describe('GET /api/v1/freelancers', () => {
  it('returns summaries with pagination meta and public caching', async () => {
    const res = await list();
    expect(res.status).toBe(200);
    expect(res.body.meta).toEqual({ page: 1, limit: 12, total: 12, totalPages: 1 });
    expect(res.headers['cache-control']).toContain('public');
    const abebe = res.body.data.find((f: { slug: string }) => f.slug === 'abebe-kebede');
    expect(abebe).toMatchObject({
      fullName: 'Abebe Kebede',
      hourlyRate: 1500,
      isAvailable: true,
      category: { slug: 'development' },
      reviewCount: 4,
    });
    expect(typeof abebe.rating).toBe('number');
    expect(abebe.skills).toEqual(expect.arrayContaining(['React', 'Node.js']));
  });

  it('ranks the best match first for a search', async () => {
    const res = await list('?q=react');
    expect(slugs(res.body)[0]).toBe('abebe-kebede');
  });

  it('matches word prefixes while typing', async () => {
    const res = await list('?q=reac');
    expect(slugs(res.body)).toContain('abebe-kebede');
  });

  it('filters by category slug', async () => {
    const res = await list('?category=design');
    expect(res.body.data.length).toBeGreaterThan(0);
    for (const f of res.body.data) expect(f.category.slug).toBe('design');
  });

  it('paginates with correct meta', async () => {
    const res = await list('?limit=5&page=2');
    expect(res.body.data).toHaveLength(5);
    expect(res.body.meta).toEqual({ page: 2, limit: 5, total: 12, totalPages: 3 });
  });

  it('returns an empty page past the end with the real total', async () => {
    const res = await list('?page=999');
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
    expect(res.body.meta.total).toBe(12);
  });

  it('ignores a query made only of symbols instead of failing', async () => {
    const res = await list(`?q=${encodeURIComponent('&|!')}`);
    expect(res.status).toBe(200);
    expect(res.body.meta.total).toBe(12);
  });

  it('sorts by hourly rate ascending', async () => {
    const rates = (await list('?sort=rate_asc')).body.data.map((f: { hourlyRate: number }) => f.hourlyRate);
    expect(rates).toEqual([...rates].sort((a, b) => a - b));
  });

  it('rejects a limit above 50', async () => {
    const res = await list('?limit=100');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('GET /api/v1/freelancers/:slug', () => {
  it('returns the full profile', async () => {
    const res = await request(app).get('/api/v1/freelancers/abebe-kebede');
    expect(res.status).toBe(200);
    const p = res.body.data;
    expect(p).toMatchObject({ slug: 'abebe-kebede', title: 'Full-Stack Developer', isHidden: false });
    expect(p.services).toHaveLength(3);
    expect(p.services[0]).toEqual(
      expect.objectContaining({ title: expect.any(String), price: expect.any(Number), deliveryDays: expect.any(Number) }),
    );
    expect(p.reviews).toHaveLength(4);
    expect(p.reviews[0].reviewer.fullName).toEqual(expect.any(String));
    expect(typeof p.rating).toBe('number');
    expect(p.languages).toContain('Amharic');
    expect(p).not.toHaveProperty('userId');
  });

  it('answers 404 for an unknown slug', async () => {
    const res = await request(app).get('/api/v1/freelancers/nobody-here');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('hides hidden freelancers from the list and the public profile', async () => {
    await db('freelancers').where({ slug: 'kidus-haile' }).update({ is_hidden: true });
    expect(slugs((await list('?limit=50')).body)).not.toContain('kidus-haile');
    expect((await request(app).get('/api/v1/freelancers/kidus-haile')).status).toBe(404);
  });
});
