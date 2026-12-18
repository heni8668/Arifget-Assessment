import { Router } from 'express';
import type { AdminController } from '../controllers/admin.controller';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { noStore } from '../middleware/cacheControl';
import type { RateLimiters } from '../middleware/rateLimiters';
import { validate } from '../middleware/validate';
import {
  adminListQuerySchema,
  categoryIdParamsSchema,
  createCategorySchema,
  moderateFreelancerSchema,
  updateCategorySchema,
  uuidParamsSchema,
} from '../validators/admin.validators';

export function adminRoutes(controller: AdminController, { limiters }: { limiters: RateLimiters }): Router {
  const router = Router();
  router.use(authenticate, noStore());

  const manageCategories = [authorize('category:manage'), limiters.write];
  router.post('/categories', ...manageCategories, validate({ body: createCategorySchema }), controller.createCategory);
  router.patch(
    '/categories/:id',
    ...manageCategories,
    validate({ params: categoryIdParamsSchema, body: updateCategorySchema }),
    controller.updateCategory,
  );
  router.delete(
    '/categories/:id',
    ...manageCategories,
    validate({ params: categoryIdParamsSchema }),
    controller.deleteCategory,
  );

  router.get(
    '/freelancers',
    authorize('freelancer:moderate'),
    validate({ query: adminListQuerySchema }),
    controller.listFreelancers,
  );
  router.patch(
    '/freelancers/:id',
    authorize('freelancer:moderate'),
    limiters.write,
    validate({ params: uuidParamsSchema, body: moderateFreelancerSchema }),
    controller.moderateFreelancer,
  );

  router.delete(
    '/reviews/:id',
    authorize('review:delete'),
    limiters.write,
    validate({ params: uuidParamsSchema }),
    controller.deleteReview,
  );
  return router;
}
