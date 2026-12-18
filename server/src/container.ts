import type { Knex } from 'knex';
import { createCategoryController } from './controllers/category.controller';
import { createCategoryRepository } from './repositories/category.repository';
import { createCategoryService } from './services/category.service';

/** Composition root: wires repositories -> services -> controllers for one database. */
export function buildContainer(db: Knex) {
  const categoryRepo = createCategoryRepository(db);

  const categoryService = createCategoryService({ categoryRepo });

  return {
    controllers: {
      category: createCategoryController(categoryService),
    },
  };
}

export type Container = ReturnType<typeof buildContainer>;
