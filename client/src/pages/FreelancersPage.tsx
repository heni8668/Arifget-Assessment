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
import { Container } from '../components/layout/Container';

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

  const activeCategory = categories.data?.find((c) => c.slug === filters.category);

  return (
    <>
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-brand-50/70 to-white">
        <div aria-hidden="true" className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_20%,transparent_70%)]" />
        <Container className="relative py-10 sm:py-12">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Find freelancers</h1>
          <p className="mt-2 text-slate-600">Search by name, skill or what you need done.</p>
          <div className="mt-6 max-w-3xl">
            <SearchBar defaultValue={filters.q} onSearch={onSearch} live />
          </div>
        </Container>
      </section>

      <Container className="grid grid-cols-1 gap-8 py-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:py-10">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="mb-3 hidden text-xs font-semibold uppercase tracking-wide text-slate-500 lg:block">Categories</h2>
          {categories.data && (
            <CategoryChips categories={categories.data} value={filters.category} onChange={(category) => setFilters({ category })} />
          )}
        </aside>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <p className="text-sm text-slate-600" aria-live="polite">
              {results.isSuccess && (
                <>
                  <span className="font-semibold text-slate-900">{`${total} freelancer${total === 1 ? '' : 's'}`}</span>
                  {activeCategory && <span>{` in ${activeCategory.name}`}</span>}
                  {filters.q && <span>{` matching "${filters.q}"`}</span>}
                </>
              )}
            </p>
            <div className="flex items-center gap-2">
              <label htmlFor={sortId} className="whitespace-nowrap text-sm text-slate-600">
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

          <section className="mt-6 space-y-6" aria-busy={results.isFetching} aria-label="Results">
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
      </Container>
    </>
  );
}
