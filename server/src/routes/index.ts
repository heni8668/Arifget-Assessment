import { Router } from 'express';
import type { Knex } from 'knex';
import { healthRoutes } from './health.routes';

export function apiRoutes(db: Knex): Router {
  const router = Router();
  router.use(healthRoutes(db));
  return router;
}
