import { Router } from 'express';
import type { ReviewController } from '../controllers/review.controller';
import { publicCache } from '../middleware/cacheControl';
import { validate } from '../middleware/validate';
import { featuredReviewsQuerySchema } from '../validators/review.validators';

export function reviewRoutes(controller: ReviewController): Router {
  const router = Router();
  router.get('/featured', publicCache(), validate({ query: featuredReviewsQuerySchema }), controller.featured);
  return router;
}
