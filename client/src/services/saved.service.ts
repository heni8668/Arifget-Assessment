import type { FreelancerSummary } from '../types/api';
import { api } from './apiClient';

export const savedService = {
  async list(): Promise<FreelancerSummary[]> {
    return (await api.get<{ data: FreelancerSummary[] }>('/me/saved')).data.data;
  },
  async save(freelancerId: string): Promise<void> {
    await api.put(`/me/saved/${freelancerId}`);
  },
  async unsave(freelancerId: string): Promise<void> {
    await api.delete(`/me/saved/${freelancerId}`);
  },
};
