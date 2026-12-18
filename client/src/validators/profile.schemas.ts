import { z } from 'zod';

const toList = (value: string) =>
  value
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

export const profileSchema = z.object({
  title: z.string().trim().min(3, 'At least 3 characters').max(80),
  bio: z.string().trim().max(2000, 'At most 2000 characters'),
  hourlyRate: z.coerce.number({ error: 'Enter a number' }).min(50, 'Minimum ETB 50').max(100_000, 'Maximum ETB 100,000'),
  location: z.string().trim().min(2, 'Enter a location').max(80),
  languages: z.string().transform(toList).pipe(z.array(z.string().min(2).max(30)).max(6, 'At most 6 languages')),
  isAvailable: z.boolean(),
  categoryId: z.coerce.number().int().positive('Choose a category'),
  avatarUrl: z.url({ protocol: /^https$/, error: 'Use an https:// image URL' }),
});
export type ProfileFormInput = z.input<typeof profileSchema>;
export type ProfileFormOutput = z.output<typeof profileSchema>;

export const serviceSchema = z.object({
  title: z.string().trim().min(3, 'At least 3 characters').max(100),
  description: z.string().trim().min(10, 'At least 10 characters').max(1000),
  price: z.coerce.number({ error: 'Enter a number' }).min(100, 'Minimum ETB 100').max(10_000_000),
  deliveryDays: z.coerce.number({ error: 'Enter a number' }).int('Whole days only').min(1, 'At least 1 day').max(365),
});
export type ServiceFormInput = z.input<typeof serviceSchema>;
export type ServiceFormOutput = z.output<typeof serviceSchema>;

export const MAX_SKILLS = 15;
export const MAX_SERVICES = 6;
