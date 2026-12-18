import { AxiosError, AxiosHeaders } from 'axios';
import type { AuthUser, Category, FeaturedReview, FreelancerProfile, FreelancerSummary, Paginated } from '../types/api';

type CategoryStats = Pick<Category, 'reviewCount' | 'avgRating' | 'startingRate' | 'topSkills'>;
const stats = (reviewCount: number, avgRating: number | null, startingRate: number | null, topSkills: string[] = []): CategoryStats => ({
  reviewCount,
  avgRating,
  startingRate,
  topSkills,
});

export const categoriesFixture: Category[] = [
  { id: 1, name: 'Admin Support', slug: 'admin-support', description: 'VA', icon: 'headset', freelancerCount: 1, ...stats(2, 4.5, 400, ['Email']) },
  { id: 2, name: 'Data & Analytics', slug: 'data', description: 'Data', icon: 'chart-column', freelancerCount: 1, ...stats(3, 5, 1300, ['SQL']) },
  { id: 3, name: 'Design & Creative', slug: 'design', description: 'Design', icon: 'palette', freelancerCount: 2, ...stats(5, 4.8, 900, ['Figma']) },
  {
    id: 4,
    name: 'Development & IT',
    slug: 'development',
    description: 'Code',
    icon: 'code',
    freelancerCount: 3,
    ...stats(10, 4.8, 1400, ['Node.js', 'PostgreSQL', 'AWS']),
  },
  { id: 5, name: 'Sales & Marketing', slug: 'marketing', description: 'Ads', icon: 'megaphone', freelancerCount: 2, ...stats(4, 4.5, 700, ['SEO']) },
  { id: 6, name: 'Translation', slug: 'translation', description: 'Lang', icon: 'languages', freelancerCount: 1, ...stats(0, null, 500) },
  { id: 7, name: 'Video & Animation', slug: 'video', description: 'Video', icon: 'clapperboard', freelancerCount: 1, ...stats(2, 4, 1000, ['After Effects']) },
  { id: 8, name: 'Writing', slug: 'writing', description: 'Words', icon: 'pen-line', freelancerCount: 1, ...stats(4, 5, 600, ['Copywriting']) },
];

export function makeFreelancer(overrides: Partial<FreelancerSummary> = {}): FreelancerSummary {
  return {
    id: 'f-1',
    slug: 'abebe-kebede',
    fullName: 'Abebe Kebede',
    title: 'Full-Stack Developer',
    avatarUrl: 'https://randomuser.me/api/portraits/men/32.jpg',
    location: 'Addis Ababa, Ethiopia',
    hourlyRate: 1200,
    isAvailable: true,
    category: { id: 4, name: 'Development & IT', slug: 'development' },
    skills: ['Docker', 'Node.js', 'PostgreSQL', 'React', 'TypeScript', 'AWS'],
    rating: 4.8,
    reviewCount: 4,
    ...overrides,
  };
}

export const freelancersFixture: FreelancerSummary[] = Array.from({ length: 6 }, (_, i) =>
  makeFreelancer({ id: `f-${i + 1}`, slug: `person-${i + 1}`, fullName: `Person ${i + 1}` }),
);

export function page<T>(data: T[], meta: Partial<Paginated<T>['meta']> = {}): Paginated<T> {
  return { data, meta: { page: 1, limit: 12, total: data.length, totalPages: data.length ? 1 : 0, ...meta } };
}

export function makeProfile(overrides: Partial<FreelancerProfile> = {}): FreelancerProfile {
  return {
    ...makeFreelancer(),
    bio: 'I build fast, secure web applications.',
    languages: ['Amharic', 'English'],
    memberSince: '2025-03-01T00:00:00.000Z',
    isHidden: false,
    services: [
      { id: 's-1', title: 'REST API development', description: 'A tested API.', price: 35000, deliveryDays: 14 },
      { id: 's-2', title: 'Code review', description: 'A deep review.', price: 9000, deliveryDays: 3 },
    ],
    reviews: [
      {
        id: 'r-1',
        rating: 5,
        comment: 'Delivered ahead of schedule.',
        createdAt: '2026-11-01T00:00:00.000Z',
        reviewer: { id: 'c-1', fullName: 'Hana Desta' },
      },
    ],
    ...overrides,
  };
}

/** An axios-shaped error carrying the API's error envelope, as services would throw it. */
export function apiError(status: number, code: string, message = code, details?: Record<string, string[]>) {
  return new AxiosError(message, String(status), undefined, undefined, {
    status,
    statusText: code,
    headers: {},
    config: { headers: new AxiosHeaders() },
    data: { error: { code, message, ...(details ? { details } : {}) } },
  });
}

export function makeUser(role: AuthUser['role'], overrides: Partial<AuthUser> = {}): AuthUser {
  const permissions = {
    client: ['saved:read', 'saved:write', 'review:create'],
    freelancer: ['profile:update:own', 'service:manage:own'],
    admin: ['category:manage', 'freelancer:moderate', 'review:delete'],
  }[role] as AuthUser['permissions'];
  return {
    id: `${role}-1`,
    email: `${role}@demo.example.com`,
    fullName: { client: 'Hana Desta', freelancer: 'Abebe Kebede', admin: 'Demo Admin' }[role],
    role,
    permissions,
    freelancerSlug: role === 'freelancer' ? 'abebe-kebede' : null,
    ...overrides,
  };
}

/** Preloaded Redux state for a signed-in user. */
export const signedInAs = (role: AuthUser['role']) => ({
  auth: { user: makeUser(role), accessToken: 'test-token', status: 'authenticated' as const },
});

export const guestState = { auth: { user: null, accessToken: null, status: 'guest' as const } };

export const featuredReviewsFixture: FeaturedReview[] = [
  {
    id: 'r-1',
    rating: 5,
    comment: 'Delivered ahead of schedule and communicated clearly.',
    createdAt: '2026-12-15T09:00:00.000Z',
    reviewer: { fullName: 'Hana Desta' },
    freelancer: { slug: 'abebe-kebede', fullName: 'Abebe Kebede', title: 'Full-Stack Developer', avatarUrl: '' },
  },
  {
    id: 'r-2',
    rating: 5,
    comment: 'Beautiful brand work, exactly what we needed.',
    createdAt: '2026-12-10T09:00:00.000Z',
    reviewer: { fullName: 'Mikias Tefera' },
    freelancer: { slug: 'rahel-tesfaye', fullName: 'Rahel Tesfaye', title: 'Brand & Logo Designer', avatarUrl: '' },
  },
  {
    id: 'r-3',
    rating: 4,
    comment: 'Solid translation with quick turnaround.',
    createdAt: '2026-12-01T09:00:00.000Z',
    reviewer: { fullName: 'Saron Abebe' },
    freelancer: { slug: 'kidus-haile', fullName: 'Kidus Haile', title: 'Amharic–English Translator', avatarUrl: '' },
  },
];
