import type { Category } from '../types/api';
import { api } from './apiClient';

export const categoryService = {
  async list(): Promise<Category[]> {
    return (await api.get<{ data: Category[] }>('/categories')).data.data;
  },
};
