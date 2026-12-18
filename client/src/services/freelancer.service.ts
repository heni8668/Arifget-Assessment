import type { FreelancerProfile, FreelancerQuery, FreelancerSummary, Paginated } from '../types/api';
import { api } from './apiClient';

/** Drops empty values so URLs stay clean and caches are keyed consistently. */
const clean = (query: FreelancerQuery) =>
  Object.fromEntries(Object.entries(query).filter(([, v]) => v !== undefined && v !== '' && v !== null));

export const freelancerService = {
  async list(query: FreelancerQuery): Promise<Paginated<FreelancerSummary>> {
    return (await api.get<Paginated<FreelancerSummary>>('/freelancers', { params: clean(query) })).data;
  },
  async get(slug: string): Promise<FreelancerProfile> {
    return (await api.get<{ data: FreelancerProfile }>(`/freelancers/${encodeURIComponent(slug)}`)).data.data;
  },
};
