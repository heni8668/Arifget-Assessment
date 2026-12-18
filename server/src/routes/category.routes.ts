import { Router } from 'express';
import type { CategoryController } from '../controllers/category.controller';
import { publicCache } from '../middleware/cacheControl';

export function categoryRoutes(controller: CategoryController): Router {
  const router = Router();
  router.get('/', publicCache(), controller.list);
  return router;
}
