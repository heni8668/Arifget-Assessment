import type { Repositories } from '../container';
import type { FreelancerSummaryDTO } from '../types/dto';
import { ApiError } from '../utils/ApiError';

export function createSavedService({ repos }: { repos: Repositories }) {
  return {
    list(userId: string): Promise<FreelancerSummaryDTO[]> {
      return repos.freelancers.findSavedByUser(userId);
    },

    async save(userId: string, freelancerId: string): Promise<void> {
      const freelancer = await repos.freelancers.findBasicById(freelancerId);
      if (!freelancer || freelancer.isHidden) throw ApiError.notFound('Freelancer');
      await repos.saved.add(userId, freelancerId);
    },

    async unsave(userId: string, freelancerId: string): Promise<void> {
      await repos.saved.remove(userId, freelancerId);
    },
  };
}

export type SavedService = ReturnType<typeof createSavedService>;
