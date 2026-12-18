import { Router } from 'express';
import type { Knex } from 'knex';

export function healthRoutes(db: Knex): Router {
  const router = Router();
  router.get('/health', async (_req, res) => {
    await db.raw('select 1');
    res.json({ data: { status: 'ok', db: 'up' } });
  });
  return router;
}
