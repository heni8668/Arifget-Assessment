import { useQuery } from '@tanstack/react-query';
import { reviewService } from '../services/review.service';

export const featuredReviewKeys = { list: (limit: number) => ['reviews', 'featured', limit] as const };

export function useFeaturedReviews(limit = 3) {
  return useQuery({
    queryKey: featuredReviewKeys.list(limit),
    queryFn: () => reviewService.featured(limit),
    staleTime: 5 * 60_000,
  });
}
