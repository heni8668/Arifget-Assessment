import { ArrowUpRight, Users } from 'lucide-react';
import { Link } from 'react-router';
import type { Category } from '../../types/api';
import { formatCurrency } from '../../utils/format';
import { Rating } from '../ui/Rating';
import { CategoryIcon } from './categoryIcons';

/** A category with the numbers a client compares by: supply, quality, price and skills. */
export function CategoryCard({ category }: { category: Category }) {
  const { freelancerCount: count, reviewCount, avgRating, startingRate, topSkills } = category;

  return (
    <Link
      to={`/freelancers?category=${category.slug}`}
      data-testid="category-card"
      className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-lg hover:shadow-brand-900/5"
    >
      <div className="flex items-start justify-between">
        <span className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100 transition group-hover:bg-brand-700 group-hover:text-white group-hover:ring-brand-700">
          <CategoryIcon name={category.icon} className="size-5" />
        </span>
        <ArrowUpRight
          aria-hidden="true"
          className="size-5 text-slate-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-700"
        />
      </div>

      <h3 className="mt-4 font-semibold text-slate-900">{category.name}</h3>
      <p className="mt-1 line-clamp-2 text-sm text-slate-600">{category.description}</p>

      {topSkills.length > 0 && (
        <ul aria-label="Top skills" className="mt-3 flex flex-wrap gap-1.5">
          {topSkills.map((skill) => (
            <li key={skill} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
              {skill}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-4">
          {reviewCount > 0 ? (
            <Rating value={avgRating} count={reviewCount} />
          ) : (
            <span className="text-sm text-slate-500">No reviews yet</span>
          )}
          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-slate-600">
            <Users aria-hidden="true" className="size-3.5" />
            {`${count} freelancer${count === 1 ? '' : 's'}`}
          </span>
        </div>
        {startingRate !== null && (
          <p className="mt-2 text-sm font-semibold text-brand-800">{`From ${formatCurrency(startingRate)}/hr`}</p>
        )}
      </div>
    </Link>
  );
}
