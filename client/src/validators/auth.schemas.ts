import { z } from 'zod';

// Mirrors the server rules so users see problems before submitting.
export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters')
  .regex(/\p{L}/u, 'Password must contain a letter')
  .regex(/\d/, 'Password must contain a number');

const email = z.string().trim().min(1, 'Email is required').pipe(z.email('Enter a valid email address'));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});
export type LoginForm = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    role: z.enum(['client', 'freelancer']),
    fullName: z.string().trim().min(2, 'Enter your full name').max(80),
    email,
    password: passwordSchema,
    title: z.string().trim().max(80).optional(),
    categoryId: z.string().optional(),
  })
  .superRefine((v, ctx) => {
    if (v.role !== 'freelancer') return;
    if (!v.title || v.title.length < 3) ctx.addIssue({ code: 'custom', path: ['title'], message: 'Title is required (3+ characters)' });
    if (!v.categoryId) ctx.addIssue({ code: 'custom', path: ['categoryId'], message: 'Choose a category' });
  });
export type RegisterForm = z.infer<typeof registerSchema>;
