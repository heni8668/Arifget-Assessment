import type { FreelancerSort } from '../types/api';

export const SORT_OPTIONS: { value: FreelancerSort; label: string }[] = [
  { value: 'relevance', label: 'Best match' },
  { value: 'rating', label: 'Top rated' },
  { value: 'rate_asc', label: 'Rate: low to high' },
  { value: 'rate_desc', label: 'Rate: high to low' },
];

export const PAGE_SIZE = 12;
export const SEARCH_DEBOUNCE_MS = 300;
export const SLOW_REQUEST_MS = 5000;
