import type { Category } from '../../types/api';
import { Skeleton } from '../ui/Skeleton';
import { CategoryCard } from './CategoryCard';

export function CategoryGrid({ categories }: { categories: Category[] }) {
  return (
    <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {categories.map((c) => (
        <li key={c.id}>
          <CategoryCard category={c} />
        </li>
      ))}
    </ul>
  );
}

export function CategoryGridSkeleton() {
  return (
    <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <li key={i}>
          <Skeleton className="h-60 rounded-2xl" />
        </li>
      ))}
    </ul>
  );
}
