import { Router } from 'express';
import type { Knex } from 'knex';
import { buildContainer } from '../container';
import { createRateLimiters } from '../middleware/rateLimiters';
import { adminRoutes } from './admin.routes';
import { authRoutes } from './auth.routes';
import { categoryRoutes } from './category.routes';
import { freelancerRoutes } from './freelancer.routes';
import { healthRoutes } from './health.routes';
import { meRoutes } from './me.routes';
import { reviewRoutes } from './review.routes';

export interface ApiRouteOptions {
  allowedOrigins: readonly string[];
}

export function apiRoutes(db: Knex, { allowedOrigins }: ApiRouteOptions): Router {
  const { controllers } = buildContainer(db);
  const limiters = createRateLimiters();
  const router = Router();

  router.use(limiters.global);
  router.use(healthRoutes(db));
  router.use('/auth', authRoutes(controllers.auth, { limiters, allowedOrigins }));
  router.use('/categories', categoryRoutes(controllers.category));
  router.use('/freelancers', freelancerRoutes(controllers, { limiters }));
  router.use('/reviews', reviewRoutes(controllers.review));
  router.use('/me', meRoutes(controllers, { limiters }));
  router.use('/admin', adminRoutes(controllers.admin, { limiters }));
  return router;
}
