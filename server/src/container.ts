import type { Knex } from 'knex';
import { createCategoryController } from './controllers/category.controller';
import { createFreelancerController } from './controllers/freelancer.controller';
import { createCategoryRepository } from './repositories/category.repository';
import { createFreelancerRepository } from './repositories/freelancer.repository';
import { createCategoryService } from './services/category.service';
import { createFreelancerService } from './services/freelancer.service';

/** Composition root: wires repositories -> services -> controllers for one database. */
export function buildContainer(db: Knex) {
  const categoryRepo = createCategoryRepository(db);
  const freelancerRepo = createFreelancerRepository(db);

  const categoryService = createCategoryService({ categoryRepo });
  const freelancerService = createFreelancerService({ freelancerRepo });

  return {
    controllers: {
      category: createCategoryController(categoryService),
      freelancer: createFreelancerController(freelancerService),
    },
  };
}

export type Container = ReturnType<typeof buildContainer>;
