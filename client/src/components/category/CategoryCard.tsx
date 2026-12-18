import { Link } from 'react-router';
import type { Category } from '../../types/api';
import { CategoryIcon } from './categoryIcons';

export function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      to={`/freelancers?category=${category.slug}`}
      data-testid="category-card"
      className="group flex h-full items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-brand-600 hover:shadow-md"
    >
      <span className="rounded-xl bg-brand-50 p-3 text-brand-700 transition group-hover:bg-brand-700 group-hover:text-white">
        <CategoryIcon name={category.icon} className="size-6" />
      </span>
      <span>
        <span className="block font-semibold text-slate-900">{category.name}</span>
        <span className="mt-0.5 block text-sm text-slate-600">{category.description}</span>
        <span className="mt-2 block text-xs font-medium text-brand-700">
          {category.freelancerCount} freelancer{category.freelancerCount === 1 ? '' : 's'}
        </span>
      </span>
    </Link>
  );
}
