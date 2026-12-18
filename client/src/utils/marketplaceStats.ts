import type { Category } from '../types/api';

export interface MarketplaceSummary {
  freelancers: number;
  categories: number;
  reviews: number;
  /** Review-weighted mean across categories, one decimal; null before any review. */
  avgRating: number | null;
}

export function summarizeMarketplace(categories: readonly Category[]): MarketplaceSummary {
  let freelancers = 0;
  let reviews = 0;
  let ratingSum = 0;
  for (const c of categories) {
    freelancers += c.freelancerCount;
    reviews += c.reviewCount;
    if (c.avgRating !== null) ratingSum += c.avgRating * c.reviewCount;
  }
  return {
    freelancers,
    categories: categories.length,
    reviews,
    avgRating: reviews === 0 ? null : Math.round((ratingSum / reviews) * 10) / 10,
  };
}
