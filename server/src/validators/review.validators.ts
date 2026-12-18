import { z } from 'zod';

export const createReviewSchema = z.object({
  rating: z.coerce.number().int().min(1, 'Rating must be 1–5').max(5, 'Rating must be 1–5'),
  comment: z.string().trim().min(10, 'Comment must be at least 10 characters').max(1000),
});
export type CreateReviewInput = z.infer<typeof createReviewSchema>;

export const freelancerIdParamsSchema = z.object({ freelancerId: z.uuid('Invalid freelancer id') });

export const featuredReviewsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(6).default(3),
});
export type FeaturedReviewsQuery = z.infer<typeof featuredReviewsQuerySchema>;
