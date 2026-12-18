import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../auth/useAuth';
import { savedService } from '../services/saved.service';
import type { FreelancerSummary } from '../types/api';
import { useToast } from './useToast';

export const savedKeys = { all: ['me', 'saved'] as const };

export function useSaved() {
  const { can } = useAuth();
  return useQuery({ queryKey: savedKeys.all, queryFn: savedService.list, enabled: can('saved:read') });
}

/** Save/unsave with an optimistic cache update, rolled back if the server says no. */
export function useToggleSaved() {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: ({ freelancer, save }: { freelancer: FreelancerSummary; save: boolean }) =>
      save ? savedService.save(freelancer.id) : savedService.unsave(freelancer.id),
    onMutate: async ({ freelancer, save }) => {
      await queryClient.cancelQueries({ queryKey: savedKeys.all });
      const previous = queryClient.getQueryData<FreelancerSummary[]>(savedKeys.all);
      queryClient.setQueryData<FreelancerSummary[]>(savedKeys.all, (list = []) =>
        save ? [freelancer, ...list.filter((f) => f.id !== freelancer.id)] : list.filter((f) => f.id !== freelancer.id),
      );
      return { previous };
    },
    onError: (_error, { save }, context) => {
      queryClient.setQueryData(savedKeys.all, context?.previous);
      toast('error', save ? 'Could not save this freelancer. Please try again.' : 'Could not remove this freelancer. Please try again.');
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: savedKeys.all }),
  });
}
