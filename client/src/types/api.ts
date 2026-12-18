/** Mirrors server/src/types/dto.ts and the auth DTOs. */

export type Role = 'client' | 'freelancer' | 'admin';

export type Permission =
  | 'saved:read'
  | 'saved:write'
  | 'review:create'
  | 'profile:update:own'
  | 'service:manage:own'
  | 'category:manage'
  | 'freelancer:moderate'
  | 'review:delete';

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PageMeta;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  icon: string;
  freelancerCount: number;
  reviewCount: number;
  avgRating: number | null;
  startingRate: number | null;
  topSkills: string[];
}

export interface FreelancerSummary {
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

export interface Service {
  id: string;
  title: string;
  description: string;
  price: number;
  deliveryDays: number;
}

export interface FeaturedReview {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer: { fullName: string };
  freelancer: { slug: string; fullName: string; title: string; avatarUrl: string };
}

export interface Review {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer: { id: string; fullName: string };
}

export interface FreelancerProfile extends FreelancerSummary {
  bio: string;
  languages: string[];
  memberSince: string;
  isHidden: boolean;
  services: Service[];
  reviews: Review[];
}

export interface AdminFreelancer extends FreelancerSummary {
  isHidden: boolean;
}

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  permissions: Permission[];
  freelancerSlug: string | null;
}

export interface AuthResult {
  user: AuthUser;
  accessToken: string;
}

export type FreelancerSort = 'relevance' | 'rating' | 'rate_asc' | 'rate_desc';

export interface FreelancerQuery {
  q?: string;
  category?: string;
  sort?: FreelancerSort;
  page?: number;
  limit?: number;
}
