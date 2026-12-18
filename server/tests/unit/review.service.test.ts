import { createReviewService } from '../../src/services/review.service';
import type { Repositories } from '../../src/container';

const visible = { id: 'f1', userId: 'owner', isHidden: false };

function repos(overrides: { freelancer?: unknown; create?: jest.Mock } = {}) {
  return {
    freelancers: { findBasicBySlug: jest.fn().mockResolvedValue('freelancer' in overrides ? overrides.freelancer : visible) },
    reviews: {
      create: overrides.create ?? jest.fn().mockResolvedValue({ id: 'r1' }),
    },
  } as unknown as Repositories;
}

const input = { rating: 5, comment: 'Excellent work, thanks!' };

describe('reviewService.create', () => {
  it('is NOT_FOUND for a hidden freelancer', async () => {
    const service = createReviewService({ repos: repos({ freelancer: { ...visible, isHidden: true } }) });
    await expect(service.create('c1', 'x', input)).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });

  it('is NOT_FOUND for an unknown freelancer', async () => {
    const service = createReviewService({ repos: repos({ freelancer: undefined }) });
    await expect(service.create('c1', 'x', input)).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });

  it('is FORBIDDEN when reviewing your own profile', async () => {
    const service = createReviewService({ repos: repos() });
    await expect(service.create('owner', 'x', input)).rejects.toMatchObject({ code: 'FORBIDDEN' });
  });

  it('is CONFLICT on a duplicate review', async () => {
    const create = jest.fn().mockRejectedValue(Object.assign(new Error('dup'), { code: '23505' }));
    const service = createReviewService({ repos: repos({ create }) });
    await expect(service.create('c1', 'x', input)).rejects.toMatchObject({ code: 'CONFLICT' });
  });
});
