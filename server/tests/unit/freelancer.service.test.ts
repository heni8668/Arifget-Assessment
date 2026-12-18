import type { FreelancerRepository } from '../../src/repositories/freelancer.repository';
import { createFreelancerService } from '../../src/services/freelancer.service';
import type { FreelancerProfileRecord } from '../../src/repositories/freelancer.repository';

const hiddenProfile = { slug: 'x', isHidden: true, userId: 'owner-1' } as FreelancerProfileRecord;

function fakeRepo(overrides: Partial<FreelancerRepository> = {}): FreelancerRepository {
  return {
    search: jest.fn().mockResolvedValue({ rows: [], total: 0 }),
    findProfileBySlug: jest.fn().mockResolvedValue(hiddenProfile),
    ...overrides,
  } as unknown as FreelancerRepository;
}

describe('freelancerService.list', () => {
  it('falls back to rating order when relevance is requested without a query', async () => {
    const repo = fakeRepo();
    await createFreelancerService({ freelancerRepo: repo }).list({ sort: 'relevance', page: 1, limit: 12 });
    expect(repo.search).toHaveBeenCalledWith(expect.objectContaining({ sort: 'rating', tsQuery: null }));
  });

  it('keeps relevance order when there is a query', async () => {
    const repo = fakeRepo();
    await createFreelancerService({ freelancerRepo: repo }).list({ q: 'react', sort: 'relevance', page: 1, limit: 12 });
    expect(repo.search).toHaveBeenCalledWith(expect.objectContaining({ sort: 'relevance', tsQuery: 'react:*' }));
  });
});

describe('freelancerService.getProfile for a hidden freelancer', () => {
  const service = createFreelancerService({ freelancerRepo: fakeRepo() });

  it.each([
    ['a guest', undefined],
    ['a client', { id: 'c1', role: 'client' as const }],
    ['another freelancer', { id: 'f2', role: 'freelancer' as const }],
  ])('is not found for %s', async (_label, viewer) => {
    await expect(service.getProfile('x', viewer)).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });

  it.each([
    ['an admin', { id: 'a1', role: 'admin' as const }],
    ['its owner', { id: 'owner-1', role: 'freelancer' as const }],
  ])('is returned to %s without leaking the owner id', async (_label, viewer) => {
    const profile = await service.getProfile('x', viewer);
    expect(profile.slug).toBe('x');
    expect(profile).not.toHaveProperty('userId');
  });
});
