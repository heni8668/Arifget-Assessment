import { useMutation, useQueryClient } from '@tanstack/react-query';
import { reviewService, type ReviewInput } from '../services/review.service';
import { freelancerKeys } from './useFreelancers';

export function useCreateReview(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ReviewInput) => reviewService.create(slug, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: freelancerKeys.detail(slug) });
      void queryClient.invalidateQueries({ queryKey: ['freelancers'] });
    },
  });
}
