import { Router, type RequestHandler } from 'express';
import type { FreelancerController } from '../controllers/freelancer.controller';
import { optionalAuthenticate } from '../middleware/authenticate';
import { noStore, publicCache } from '../middleware/cacheControl';
import { validate } from '../middleware/validate';
import { listQuerySchema, slugParamsSchema } from '../validators/freelancer.validators';

/** Guests share a cacheable response; signed-in viewers may see private data (hidden profiles). */
const cacheForViewer: RequestHandler = (req, res, next) => {
  res.vary('Authorization');
  return (req.user ? noStore() : publicCache())(req, res, next);
};

export function freelancerRoutes(controller: FreelancerController): Router {
  const router = Router();
  router.get('/', publicCache(), validate({ query: listQuerySchema }), controller.list);
  router.get(
    '/:slug',
    optionalAuthenticate,
    cacheForViewer,
    validate({ params: slugParamsSchema }),
    controller.getBySlug,
  );
  return router;
}
