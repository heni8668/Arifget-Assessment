import { SearchX } from 'lucide-react';
import { useCallback, useId } from 'react';
import { CategoryChips } from '../components/category/CategoryChips';
import { useAuth } from '../auth/useAuth';
import { FreelancerGrid, FreelancerGridSkeleton } from '../components/freelancer/FreelancerGrid';
import { SaveButton } from '../components/freelancer/SaveButton';
import { SearchBar } from '../components/search/SearchBar';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { Select } from '../components/ui/Input';
import { Pagination } from '../components/ui/Pagination';
import { SlowServerNotice } from '../components/ui/SlowServerNotice';
import { useCategories } from '../hooks/useCategories';
import { useFreelancers } from '../hooks/useFreelancers';
import { useSearchFilters } from '../hooks/useSearchFilters';
import { useSlowLoading } from '../hooks/useSlowLoading';
import type { FreelancerSort } from '../types/api';
import { PAGE_SIZE, SORT_OPTIONS } from '../utils/constants';

export default function FreelancersPage() {
  const sortId = useId();
  const { can } = useAuth();
  const { filters, setFilters, clearFilters } = useSearchFilters();
  const categories = useCategories();
  const results = useFreelancers({ ...filters, limit: PAGE_SIZE });
  const slow = useSlowLoading(results.isPending);

  const onSearch = useCallback((q: string) => setFilters({ q }), [setFilters]);
  const onPage = (page: number) => {
    setFilters({ page });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const total = results.data?.meta.total ?? 0;
  const hasFilters = Boolean(filters.q || filters.category);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="space-y-5">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Find freelancers</h1>
          <p className="mt-1 text-slate-600">Search by name, skill or what you need done.</p>
        </div>
        <SearchBar defaultValue={filters.q} onSearch={onSearch} live />
        {categories.data && (
          <CategoryChips categories={categories.data} value={filters.category} onChange={(category) => setFilters({ category })} />
        )}
      </header>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600" aria-live="polite">
          {results.isSuccess && `${total} freelancer${total === 1 ? '' : 's'}`}
        </p>
        <div className="flex items-center gap-2">
          <label htmlFor={sortId} className="text-sm text-slate-600">
            Sort by
          </label>
          <Select
            id={sortId}
            value={filters.sort}
            onChange={(e) => setFilters({ sort: e.target.value as FreelancerSort })}
            className="w-48"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <section className="mt-6 space-y-6" aria-busy={results.isFetching}>
        {slow && <SlowServerNotice />}
        {results.isPending ? (
          <FreelancerGridSkeleton />
        ) : results.isError ? (
          <ErrorState message="We could not load freelancers." onRetry={() => results.refetch()} />
        ) : results.data.data.length === 0 ? (
          <EmptyState
            icon={<SearchX className="size-10" />}
            title="No freelancers match your search"
            description="Try a different keyword or browse all categories."
            action={
              hasFilters && (
                <Button variant="secondary" onClick={clearFilters}>
                  Clear filters
                </Button>
              )
            }
          />
        ) : (
          <>
            <FreelancerGrid
              freelancers={results.data.data}
              renderAction={can('saved:write') ? (f) => <SaveButton freelancer={f} /> : undefined}
            />
            <Pagination page={results.data.meta.page} totalPages={results.data.meta.totalPages} onChange={onPage} />
          </>
        )}
      </section>
    </div>
  );
}
