import type { RequestHandler } from 'express';
import type { CategoryService } from '../services/category.service';

export function createCategoryController(categoryService: CategoryService) {
  const list: RequestHandler = async (_req, res) => {
    res.json({ data: await categoryService.list() });
  };
  return { list };
}

export type CategoryController = ReturnType<typeof createCategoryController>;
