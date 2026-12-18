/** Shapes returned by the API. The client mirrors these in client/src/types/api.ts. */

export interface CategoryDTO {
  id: number;
  name: string;
  slug: string;
  description: string;
  icon: string;
  freelancerCount: number;
  /** Reviews across the category's visible freelancers. */
  reviewCount: number;
  /** Mean of those reviews, one decimal; null when there are none. */
  avgRating: number | null;
  /** Lowest hourly rate in the category; null when it has no freelancers. */
  startingRate: number | null;
  /** Up to three most common skills, ties broken alphabetically. */
  topSkills: string[];
}

export interface FreelancerSummaryDTO {
  id: string;
  slug: string;
  fullName: string;
  title: string;
  avatarUrl: string;
  location: string;
  hourlyRate: number;
  isAvailable: boolean;
  category: { id: number; name: string; slug: string };
  skills: string[];
  rating: number | null;
  reviewCount: number;
}

export interface ServiceDTO {
  id: string;
  title: string;
  description: string;
  price: number;
  deliveryDays: number;
}

export interface ReviewDTO {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer: { id: string; fullName: string };
}

/** A review shown on the homepage: who wrote it, about whom, without account details. */
export interface FeaturedReviewDTO {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer: { fullName: string };
  freelancer: { slug: string; fullName: string; title: string; avatarUrl: string };
}

export interface FreelancerProfileDTO extends FreelancerSummaryDTO {
  bio: string;
  languages: string[];
  memberSince: string;
  isHidden: boolean;
  services: ServiceDTO[];
  reviews: ReviewDTO[];
}
