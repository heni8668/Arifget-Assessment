import { z } from 'zod';

const httpsUrl = z.url({ protocol: /^https$/, error: 'Must be an https URL' }).max(500);

export const updateProfileSchema = z
  .object({
    title: z.string().trim().min(3).max(80),
    bio: z.string().trim().max(2000),
    hourlyRate: z.coerce.number().min(50).max(100_000),
    location: z.string().trim().min(2).max(80),
    languages: z.array(z.string().trim().min(2).max(30)).max(6),
    isAvailable: z.boolean(),
    categoryId: z.coerce.number().int().positive(),
    avatarUrl: httpsUrl,
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: 'Provide at least one field to update' });
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export const setSkillsSchema = z.object({
  skills: z.array(z.string().trim().min(1).max(30)).min(1, 'Add at least one skill').max(15, 'At most 15 skills'),
});

const serviceFields = {
  title: z.string().trim().min(3).max(100),
  description: z.string().trim().min(10).max(1000),
  price: z.coerce.number().min(100).max(10_000_000),
  deliveryDays: z.coerce.number().int().min(1).max(365),
};

export const createServiceSchema = z.object(serviceFields);
export type CreateServiceInput = z.infer<typeof createServiceSchema>;

export const updateServiceSchema = z
  .object(serviceFields)
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: 'Provide at least one field to update' });
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;

export const serviceIdParamsSchema = z.object({ id: z.uuid('Invalid service id') });
