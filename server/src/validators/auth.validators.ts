import { z } from 'zod';

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters')
  .regex(/\p{L}/u, 'Password must contain a letter')
  .regex(/\d/, 'Password must contain a number');

const emailSchema = z.string().trim().toLowerCase().pipe(z.email('Enter a valid email address').max(254));

export const registerSchema = z
  .object({
    email: emailSchema,
    password: passwordSchema,
    fullName: z.string().trim().min(2).max(80),
    role: z.enum(['client', 'freelancer']),
    title: z.string().trim().min(3).max(80).optional(),
    categoryId: z.coerce.number().int().positive().optional(),
  })
  .superRefine((value, ctx) => {
    if (value.role !== 'freelancer') return;
    if (!value.title) ctx.addIssue({ code: 'custom', path: ['title'], message: 'Title is required for freelancers' });
    if (!value.categoryId) {
      ctx.addIssue({ code: 'custom', path: ['categoryId'], message: 'Category is required for freelancers' });
    }
  });
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(200),
});
export type LoginInput = z.infer<typeof loginSchema>;
