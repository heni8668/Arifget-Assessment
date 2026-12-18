import { useQuery } from '@tanstack/react-query';
import { categoryService } from '../services/category.service';

export const categoryKeys = { all: ['categories'] as const };

export function useCategories() {
  return useQuery({ queryKey: categoryKeys.all, queryFn: categoryService.list, staleTime: 5 * 60_000 });
}
