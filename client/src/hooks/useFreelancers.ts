import { keepPreviousData, useQuery, type QueryClient } from '@tanstack/react-query';
import { freelancerService } from '../services/freelancer.service';
import type { FreelancerQuery } from '../types/api';

export const freelancerKeys = {
  list: (query: FreelancerQuery) => ['freelancers', query] as const,
  detail: (slug: string) => ['freelancer', slug] as const,
};

export function useFreelancers(query: FreelancerQuery) {
  return useQuery({
    queryKey: freelancerKeys.list(query),
    queryFn: () => freelancerService.list(query),
    placeholderData: keepPreviousData, // keep showing the current page while the next loads
  });
}

export function useFreelancer(slug: string) {
  return useQuery({
    queryKey: freelancerKeys.detail(slug),
    queryFn: () => freelancerService.get(slug),
    enabled: Boolean(slug),
  });
}

/** Warms the cache when a card is hovered, so opening the profile feels instant. */
export function prefetchFreelancer(queryClient: QueryClient, slug: string) {
  return queryClient.prefetchQuery({
    queryKey: freelancerKeys.detail(slug),
    queryFn: () => freelancerService.get(slug),
    staleTime: 60_000,
  });
}
