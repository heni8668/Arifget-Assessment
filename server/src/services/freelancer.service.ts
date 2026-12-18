import type { FreelancerRepository } from '../repositories/freelancer.repository';
import type { Viewer } from '../types/auth';
import type { FreelancerProfileDTO, FreelancerSummaryDTO } from '../types/dto';
import { ApiError } from '../utils/ApiError';
import { buildTsQuery } from '../utils/buildTsQuery';
import { offsetFor, toPageMeta, type PageMeta } from '../utils/pagination';
import type { ListQuery } from '../validators/freelancer.validators';

export function createFreelancerService({ freelancerRepo }: { freelancerRepo: FreelancerRepository }) {
  return {
    async list(params: ListQuery): Promise<{ data: FreelancerSummaryDTO[]; meta: PageMeta }> {
      const tsQuery = buildTsQuery(params.q);
      // "Relevance" means nothing without search terms; best-rated first is the useful default.
      const sort = params.sort === 'relevance' && !tsQuery ? 'rating' : params.sort;
      const { rows, total } = await freelancerRepo.search({
        tsQuery,
        categorySlug: params.category,
        sort,
        limit: params.limit,
        offset: offsetFor(params.page, params.limit),
      });
      return { data: rows, meta: toPageMeta(params.page, params.limit, total) };
    },

    /** Hidden profiles exist only for admins and their owner; everyone else gets a plain 404. */
    async getProfile(slug: string, viewer?: Viewer): Promise<FreelancerProfileDTO> {
      const record = await freelancerRepo.findProfileBySlug(slug);
      if (!record) throw ApiError.notFound('Freelancer');
      const canSeeHidden = viewer?.role === 'admin' || viewer?.id === record.userId;
      if (record.isHidden && !canSeeHidden) throw ApiError.notFound('Freelancer');
      const { userId: _userId, ...profile } = record;
      return profile;
    },
  };
}

export type FreelancerService = ReturnType<typeof createFreelancerService>;
