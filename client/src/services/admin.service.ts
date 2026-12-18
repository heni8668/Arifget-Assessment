import type { AdminFreelancer, Category, Paginated } from '../types/api';
import { api } from './apiClient';

export interface CategoryInput {
  name: string;
  description: string;
  icon: string;
}

export interface AdminFreelancerQuery {
  q?: string;
  page?: number;
  limit?: number;
}

export const adminService = {
  async createCategory(input: CategoryInput): Promise<Category> {
    return (await api.post<{ data: Category }>('/admin/categories', input)).data.data;
  },
  async updateCategory(id: number, patch: Partial<CategoryInput>): Promise<Category> {
    return (await api.patch<{ data: Category }>(`/admin/categories/${id}`, patch)).data.data;
  },
  async deleteCategory(id: number): Promise<void> {
    await api.delete(`/admin/categories/${id}`);
  },
  async listFreelancers(query: AdminFreelancerQuery): Promise<Paginated<AdminFreelancer>> {
    return (await api.get<Paginated<AdminFreelancer>>('/admin/freelancers', { params: query })).data;
  },
  async setHidden(id: string, isHidden: boolean): Promise<{ id: string; isHidden: boolean }> {
    return (await api.patch<{ data: { id: string; isHidden: boolean } }>(`/admin/freelancers/${id}`, { isHidden })).data.data;
  },
  async deleteReview(id: string): Promise<void> {
    await api.delete(`/admin/reviews/${id}`);
  },
};
