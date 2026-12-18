import { Router, type RequestHandler } from 'express';
import type { FreelancerController } from '../controllers/freelancer.controller';
import type { ReviewController } from '../controllers/review.controller';
import { authenticate, optionalAuthenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { noStore, publicCache } from '../middleware/cacheControl';
import type { RateLimiters } from '../middleware/rateLimiters';
import { validate } from '../middleware/validate';
import { listQuerySchema, slugParamsSchema } from '../validators/freelancer.validators';
import { createReviewSchema } from '../validators/review.validators';

/** Guests share a cacheable response; signed-in viewers may see private data (hidden profiles). */
const cacheForViewer: RequestHandler = (req, res, next) => {
  res.vary('Authorization');
  return (req.user ? noStore() : publicCache())(req, res, next);
};

export function freelancerRoutes(
  controllers: { freelancer: FreelancerController; review: ReviewController },
  { limiters }: { limiters: RateLimiters },
): Router {
  const controller = controllers.freelancer;
  const router = Router();
  router.get('/', publicCache(), validate({ query: listQuerySchema }), controller.list);
  router.get(
    '/:slug',
    optionalAuthenticate,
    cacheForViewer,
    validate({ params: slugParamsSchema }),
    controller.getBySlug,
  );
  router.post(
    '/:slug/reviews',
    authenticate,
    authorize('review:create'),
    noStore(),
    limiters.write,
    validate({ params: slugParamsSchema, body: createReviewSchema }),
    controllers.review.create,
  );
  return router;
}
