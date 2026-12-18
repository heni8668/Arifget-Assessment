import request from 'supertest';
import { createApp } from '../../src/app';
import { closeTestDb, db, resetTestDb } from '../helpers/db';

beforeAll(() => resetTestDb());
afterAll(closeTestDb);

interface FeaturedReview {
  rating: number;
  createdAt: string;
  comment: string;
  reviewer: Record<string, unknown>;
  freelancer: { slug: string; fullName: string; title: string; avatarUrl: string };
}

describe('GET /api/v1/reviews/featured', () => {
  const app = createApp();
  const get = (query = '') => request(app).get(`/api/v1/reviews/featured${query}`);

  it('returns three reviews by default, best rated first, then newest', async () => {
    const res = await get();
    expect(res.status).toBe(200);
    const reviews: FeaturedReview[] = res.body.data;
    expect(reviews).toHaveLength(3);
    for (let i = 1; i < reviews.length; i++) {
      const [prev, cur] = [reviews[i - 1]!, reviews[i]!];
      expect(prev.rating > cur.rating || (prev.rating === cur.rating && prev.createdAt >= cur.createdAt)).toBe(true);
    }
  });

  it('features each freelancer at most once, so the section shows variety', async () => {
    const slugs = ((await get('?limit=6')).body.data as FeaturedReview[]).map((r) => r.freelancer.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('names the reviewer and the freelancer without leaking account details', async () => {
    const [review] = (await get()).body.data as FeaturedReview[];
    expect(review!.reviewer).toEqual({ fullName: expect.any(String) });
    expect(review!.freelancer).toEqual({
      slug: expect.any(String),
      fullName: expect.any(String),
      title: expect.any(String),
      avatarUrl: expect.any(String),
    });
    expect(review!.comment.length).toBeGreaterThan(0);
  });

  it('leaves out reviews of hidden freelancers', async () => {
    const top = (await get('?limit=6')).body.data as FeaturedReview[];
    const hiddenSlug = top[0]!.freelancer.slug;
    await db('freelancers').where({ slug: hiddenSlug }).update({ is_hidden: true });
    const after = (await get('?limit=6')).body.data as FeaturedReview[];
    expect(after.map((r) => r.freelancer.slug)).not.toContain(hiddenSlug);
    await db('freelancers').where({ slug: hiddenSlug }).update({ is_hidden: false });
  });

  it('accepts a limit from 1 to 6', async () => {
    expect((await get('?limit=6')).body.data).toHaveLength(6);
    expect((await get('?limit=0')).status).toBe(400);
    expect((await get('?limit=7')).status).toBe(400);
  });

  it('is publicly cacheable', async () => {
    expect((await get()).headers['cache-control']).toBe('public, max-age=60, stale-while-revalidate=300');
  });
});
