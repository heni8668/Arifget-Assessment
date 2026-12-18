import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import type { FreelancerSort } from '../types/api';
import { SORT_OPTIONS } from '../utils/constants';

export interface SearchFilters {
  q: string;
  category: string;
  sort: FreelancerSort;
  page: number;
}

const SORTS = new Set(SORT_OPTIONS.map((o) => o.value));

/** Search state lives in the URL: shareable, bookmarkable and back-button friendly. */
export function useSearchFilters() {
  const [params, setParams] = useSearchParams();

  const filters: SearchFilters = useMemo(() => {
    const sort = params.get('sort') as FreelancerSort | null;
    const page = Number(params.get('page'));
    return {
      q: params.get('q') ?? '',
      category: params.get('category') ?? '',
      sort: sort && SORTS.has(sort) ? sort : 'relevance',
      page: Number.isInteger(page) && page > 0 ? page : 1,
    };
  }, [params]);

  const setFilters = useCallback(
    (patch: Partial<SearchFilters>) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(patch)) {
            const isDefault = value === '' || value === undefined || (key === 'sort' && value === 'relevance') || (key === 'page' && value === 1);
            if (isDefault) next.delete(key);
            else next.set(key, String(value));
          }
          // Any change other than paging starts again from page 1.
          if (!('page' in patch)) next.delete('page');
          return next;
        },
        { replace: 'q' in patch && Object.keys(patch).length === 1 },
      );
    },
    [setParams],
  );

  const clearFilters = useCallback(() => setParams(new URLSearchParams()), [setParams]);

  return { filters, setFilters, clearFilters };
}
