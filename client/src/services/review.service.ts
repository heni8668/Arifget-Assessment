import type { FeaturedReview, Review } from '../types/api';
import { api } from './apiClient';

export interface ReviewInput {
  rating: number;
  comment: string;
}

export const reviewService = {
  async featured(limit = 3): Promise<FeaturedReview[]> {
    return (await api.get<{ data: FeaturedReview[] }>('/reviews/featured', { params: { limit } })).data.data;
  },

  async create(slug: string, input: ReviewInput): Promise<Review> {
    return (await api.post<{ data: Review }>(`/freelancers/${encodeURIComponent(slug)}/reviews`, input)).data.data;
  },
};
