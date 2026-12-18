import { z } from 'zod';

const categoryFields = {
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().min(2).max(200),
  icon: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/, 'Use a lucide icon name, e.g. "code"')
    .max(40),
};

export const createCategorySchema = z.object(categoryFields);
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;

export const updateCategorySchema = z
  .object(categoryFields)
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: 'Provide at least one field to update' });
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;

export const categoryIdParamsSchema = z.object({ id: z.coerce.number().int().positive() });
export const uuidParamsSchema = z.object({ id: z.uuid() });

export const moderateFreelancerSchema = z.object({ isHidden: z.boolean() });

export const adminListQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});
export type AdminListQuery = z.infer<typeof adminListQuerySchema>;
