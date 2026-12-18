import type { Repositories } from '../container';
import type { FeaturedReviewDTO, ReviewDTO } from '../types/dto';
import { ApiError } from '../utils/ApiError';
import type { CreateReviewInput } from '../validators/review.validators';

const PG_UNIQUE_VIOLATION = '23505';

export function createReviewService({ repos }: { repos: Repositories }) {
  return {
    async create(clientId: string, slug: string, input: CreateReviewInput): Promise<ReviewDTO> {
      const freelancer = await repos.freelancers.findBasicBySlug(slug);
      if (!freelancer || freelancer.isHidden) throw ApiError.notFound('Freelancer');
      if (freelancer.userId === clientId) throw ApiError.forbidden('You cannot review your own profile');
      try {
        return await repos.reviews.create({ freelancerId: freelancer.id, clientId, ...input });
      } catch (err) {
        if ((err as { code?: string }).code === PG_UNIQUE_VIOLATION) {
          throw ApiError.conflict('You have already reviewed this freelancer');
        }
        throw err;
      }
    },

    featured(limit: number): Promise<FeaturedReviewDTO[]> {
      return repos.reviews.findFeatured(limit);
    },

    async remove(reviewId: string): Promise<void> {
      if (!(await repos.reviews.remove(reviewId))) throw ApiError.notFound('Review');
    },
  };
}

export type ReviewService = ReturnType<typeof createReviewService>;
