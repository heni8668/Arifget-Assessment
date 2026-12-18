import type { Review } from '../types/api';
import { api } from './apiClient';

export interface ReviewInput {
  rating: number;
  comment: string;
}

export const reviewService = {
  async create(slug: string, input: ReviewInput): Promise<Review> {
    return (await api.post<{ data: Review }>(`/freelancers/${encodeURIComponent(slug)}/reviews`, input)).data.data;
  },
};
