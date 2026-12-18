import { Router } from 'express';
import type { Knex } from 'knex';
import { buildContainer } from '../container';
import { categoryRoutes } from './category.routes';
import { healthRoutes } from './health.routes';

export function apiRoutes(db: Knex): Router {
  const { controllers } = buildContainer(db);
  const router = Router();
  router.use(healthRoutes(db));
  router.use('/categories', categoryRoutes(controllers.category));
  return router;
}
