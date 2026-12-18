import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { adminService, type AdminFreelancerQuery, type CategoryInput } from '../services/admin.service';
import { categoryKeys } from './useCategories';
import { freelancerKeys } from './useFreelancers';

export const adminKeys = {
  freelancers: (query: AdminFreelancerQuery) => ['admin', 'freelancers', query] as const,
};

export function useAdminFreelancers(query: AdminFreelancerQuery) {
  return useQuery({
    queryKey: adminKeys.freelancers(query),
    queryFn: () => adminService.listFreelancers(query),
    placeholderData: keepPreviousData,
  });
}

export function useSetHidden() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isHidden }: { id: string; isHidden: boolean }) => adminService.setHidden(id, isHidden),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin', 'freelancers'] });
      void queryClient.invalidateQueries({ queryKey: ['freelancers'] });
      void queryClient.invalidateQueries({ queryKey: ['freelancer'] });
      void queryClient.invalidateQueries({ queryKey: categoryKeys.all });
    },
  });
}

function useInvalidateCategories() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: categoryKeys.all });
}

export function useCreateCategory() {
  const onSuccess = useInvalidateCategories();
  return useMutation({ mutationFn: (input: CategoryInput) => adminService.createCategory(input), onSuccess });
}

export function useUpdateCategory() {
  const onSuccess = useInvalidateCategories();
  return useMutation({
    mutationFn: ({ id, patch }: { id: number; patch: Partial<CategoryInput> }) => adminService.updateCategory(id, patch),
    onSuccess,
  });
}

export function useDeleteCategory() {
  const onSuccess = useInvalidateCategories();
  return useMutation({ mutationFn: (id: number) => adminService.deleteCategory(id), onSuccess });
}

export function useDeleteReview(slug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reviewId: string) => adminService.deleteReview(reviewId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: freelancerKeys.detail(slug) });
      void queryClient.invalidateQueries({ queryKey: ['freelancers'] });
    },
  });
}
