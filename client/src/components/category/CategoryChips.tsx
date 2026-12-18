import type { Category } from '../../types/api';
import { cn } from '../../utils/cn';

const option = (active: boolean) =>
  cn(
    // Mobile: scrollable pills. Desktop (lg): a vertical sidebar list with counts.
    'flex shrink-0 items-center justify-between gap-3 rounded-full border px-4 py-1.5 text-sm font-medium transition',
    'lg:w-full lg:rounded-lg lg:border-transparent lg:px-3 lg:py-2 lg:text-left',
    active
      ? 'border-brand-700 bg-brand-700 text-white lg:bg-brand-50 lg:text-brand-800'
      : 'border-slate-300 bg-white text-slate-700 hover:border-brand-600 lg:bg-transparent lg:hover:bg-slate-100',
  );

const countClass = (active: boolean) =>
  cn('hidden rounded-full px-2 text-xs tabular-nums lg:inline', active ? 'bg-brand-100 text-brand-800' : 'bg-slate-100 text-slate-500');

/** "All" clears the category. */
export function CategoryChips({ categories, value, onChange }: { categories: Category[]; value: string; onChange: (slug: string) => void }) {
  const total = categories.reduce((sum, c) => sum + c.freelancerCount, 0);
  return (
    <div
      role="group"
      aria-label="Filter by category"
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0 lg:flex-col lg:flex-nowrap lg:gap-0.5 lg:overflow-visible lg:pb-0"
    >
      <button type="button" aria-pressed={value === ''} className={option(value === '')} onClick={() => onChange('')}>
        All categories
        <span className={countClass(value === '')}>{total}</span>
      </button>
      {categories.map((c) => (
        <button key={c.slug} type="button" aria-pressed={value === c.slug} className={option(value === c.slug)} onClick={() => onChange(c.slug)}>
          {c.name}
          <span className={countClass(value === c.slug)}>{c.freelancerCount}</span>
        </button>
      ))}
    </div>
  );
}
