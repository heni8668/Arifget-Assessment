import { Router } from 'express';
import type { Knex } from 'knex';
import { buildContainer } from '../container';
import { categoryRoutes } from './category.routes';
import { freelancerRoutes } from './freelancer.routes';
import { healthRoutes } from './health.routes';

export function apiRoutes(db: Knex): Router {
  const { controllers } = buildContainer(db);
  const router = Router();
  router.use(healthRoutes(db));
  router.use('/categories', categoryRoutes(controllers.category));
  router.use('/freelancers', freelancerRoutes(controllers.freelancer));
  return router;
}
