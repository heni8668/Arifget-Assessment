import type { FreelancerProfile, Service } from '../types/api';
import { api } from './apiClient';

export interface ProfilePatch {
  title?: string;
  bio?: string;
  hourlyRate?: number;
  location?: string;
  languages?: string[];
  isAvailable?: boolean;
  categoryId?: number;
  avatarUrl?: string;
}

export type ServiceInput = Omit<Service, 'id'>;

export const profileService = {
  async get(): Promise<FreelancerProfile> {
    return (await api.get<{ data: FreelancerProfile }>('/me/profile')).data.data;
  },
  async update(patch: ProfilePatch): Promise<FreelancerProfile> {
    return (await api.patch<{ data: FreelancerProfile }>('/me/profile', patch)).data.data;
  },
  async setSkills(skills: string[]): Promise<FreelancerProfile> {
    return (await api.put<{ data: FreelancerProfile }>('/me/profile/skills', { skills })).data.data;
  },
  async createService(input: ServiceInput): Promise<Service> {
    return (await api.post<{ data: Service }>('/me/services', input)).data.data;
  },
  async updateService(id: string, patch: Partial<ServiceInput>): Promise<Service> {
    return (await api.patch<{ data: Service }>(`/me/services/${id}`, patch)).data.data;
  },
  async deleteService(id: string): Promise<void> {
    await api.delete(`/me/services/${id}`);
  },
};
