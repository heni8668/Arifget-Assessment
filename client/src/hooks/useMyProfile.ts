import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '../auth/useAuth';
import { profileService, type ProfilePatch, type ServiceInput } from '../services/profile.service';
import type { FreelancerProfile } from '../types/api';
import { freelancerKeys } from './useFreelancers';

export const myProfileKeys = { all: ['me', 'profile'] as const };

export function useMyProfile() {
  const { can } = useAuth();
  return useQuery({ queryKey: myProfileKeys.all, queryFn: profileService.get, enabled: can('profile:update:own') });
}

/** After any change, refresh the dashboard copy and the public profile/search caches. */
function useInvalidateProfile() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  return () => {
    void queryClient.invalidateQueries({ queryKey: myProfileKeys.all });
    if (user?.freelancerSlug) void queryClient.invalidateQueries({ queryKey: freelancerKeys.detail(user.freelancerSlug) });
    void queryClient.invalidateQueries({ queryKey: ['freelancers'] });
  };
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: (patch: ProfilePatch) => profileService.update(patch),
    onSuccess: (profile: FreelancerProfile) => {
      queryClient.setQueryData(myProfileKeys.all, profile);
      invalidate();
    },
  });
}

export function useSetSkills() {
  const invalidate = useInvalidateProfile();
  return useMutation({ mutationFn: (skills: string[]) => profileService.setSkills(skills), onSuccess: invalidate });
}

export function useCreateService() {
  const invalidate = useInvalidateProfile();
  return useMutation({ mutationFn: (input: ServiceInput) => profileService.createService(input), onSuccess: invalidate });
}

export function useUpdateService() {
  const invalidate = useInvalidateProfile();
  return useMutation({
    mutationFn: ({ id, patch }: { id: string; patch: Partial<ServiceInput> }) => profileService.updateService(id, patch),
    onSuccess: invalidate,
  });
}

export function useDeleteService() {
  const invalidate = useInvalidateProfile();
  return useMutation({ mutationFn: (id: string) => profileService.deleteService(id), onSuccess: invalidate });
}
