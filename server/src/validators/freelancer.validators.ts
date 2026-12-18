import { z } from 'zod';

export const SORTS = ['relevance', 'rating', 'rate_asc', 'rate_desc'] as const;
export type FreelancerSort = (typeof SORTS)[number];

export const listQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, 'Invalid category')
    .max(60)
    .optional(),
  sort: z.enum(SORTS).default('relevance'),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});
export type ListQuery = z.infer<typeof listQuerySchema>;

export const slugParamsSchema = z.object({
  slug: z.string().trim().min(1).max(120),
});
