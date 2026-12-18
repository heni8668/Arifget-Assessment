import type { Category } from '../../types/api';
import { cn } from '../../utils/cn';

const chip = (active: boolean) =>
  cn(
    'shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition',
    active ? 'border-brand-700 bg-brand-700 text-white' : 'border-slate-300 bg-white text-slate-700 hover:border-brand-600',
  );

/** Horizontal, scrollable on mobile. "All" clears the category. */
export function CategoryChips({ categories, value, onChange }: { categories: Category[]; value: string; onChange: (slug: string) => void }) {
  return (
    <div role="group" aria-label="Filter by category" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0">
      <button type="button" aria-pressed={value === ''} className={chip(value === '')} onClick={() => onChange('')}>
        All
      </button>
      {categories.map((c) => (
        <button key={c.slug} type="button" aria-pressed={value === c.slug} className={chip(value === c.slug)} onClick={() => onChange(c.slug)}>
          {c.name}
        </button>
      ))}
    </div>
  );
}
