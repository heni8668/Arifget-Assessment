import type { CategoryRepository } from '../repositories/category.repository';
import type { CategoryDTO } from '../types/dto';

export function createCategoryService({ categoryRepo }: { categoryRepo: CategoryRepository }) {
  return {
    list(): Promise<CategoryDTO[]> {
      return categoryRepo.findAllWithCounts();
    },
  };
}

export type CategoryService = ReturnType<typeof createCategoryService>;
