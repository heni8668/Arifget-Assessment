import type { RequestHandler } from 'express';
import type { ReviewService } from '../services/review.service';
import type { CreateReviewInput } from '../validators/review.validators';

export function createReviewController(reviewService: ReviewService) {
  const create: RequestHandler = async (req, res) => {
    const { slug } = res.locals.params as { slug: string };
    const review = await reviewService.create(req.user!.id, slug, res.locals.body as CreateReviewInput);
    res.status(201).json({ data: review });
  };

  return { create };
}

export type ReviewController = ReturnType<typeof createReviewController>;
