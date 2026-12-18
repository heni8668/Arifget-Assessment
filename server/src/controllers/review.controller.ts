import type { RequestHandler } from 'express';
import type { ReviewService } from '../services/review.service';
import type { CreateReviewInput, FeaturedReviewsQuery } from '../validators/review.validators';

export function createReviewController(reviewService: ReviewService) {
  const create: RequestHandler = async (req, res) => {
    const { slug } = res.locals.params as { slug: string };
    const review = await reviewService.create(req.user!.id, slug, res.locals.body as CreateReviewInput);
    res.status(201).json({ data: review });
  };

  const featured: RequestHandler = async (_req, res) => {
    const { limit } = res.locals.query as FeaturedReviewsQuery;
    res.json({ data: await reviewService.featured(limit) });
  };

  return { create, featured };
}

export type ReviewController = ReturnType<typeof createReviewController>;
