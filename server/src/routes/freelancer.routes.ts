import { Router } from 'express';
import type { FreelancerController } from '../controllers/freelancer.controller';
import { publicCache } from '../middleware/cacheControl';
import { validate } from '../middleware/validate';
import { listQuerySchema, slugParamsSchema } from '../validators/freelancer.validators';

export function freelancerRoutes(controller: FreelancerController): Router {
  const router = Router();
  router.get('/', publicCache(), validate({ query: listQuerySchema }), controller.list);
  router.get('/:slug', publicCache(), validate({ params: slugParamsSchema }), controller.getBySlug);
  return router;
}
