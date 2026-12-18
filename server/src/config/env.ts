import { randomBytes } from 'node:crypto';
import 'dotenv/config';
import { z } from 'zod';

const booleanString = z
  .enum(['true', 'false'])
  .default('false')
  .transform((v) => v === 'true');

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z.string({ error: 'JWT_SECRET is required in production' }).min(32, 'JWT_SECRET must be at least 32 characters'),
  CORS_ORIGINS: z
    .string()
    .default('')
    .transform((v) =>
      v
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean),
    ),
  COOKIE_SECURE: booleanString,
  DB_POOL_MAX: z.coerce.number().int().positive().default(10),
});

export type Env = z.infer<typeof envSchema>;

/**
 * Development and tests need no configured secret: each process gets a random one
 * (sessions simply end on restart). Production must set JWT_SECRET, unless a local
 * container opts in with ALLOW_EPHEMERAL_JWT_SECRET=true. No secret lives in the repo.
 */
function withJwtSecret(raw: NodeJS.ProcessEnv): NodeJS.ProcessEnv {
  if (raw.JWT_SECRET) return raw;
  const production = (raw.NODE_ENV ?? 'development') === 'production';
  if (production && raw.ALLOW_EPHEMERAL_JWT_SECRET !== 'true') return { ...raw, JWT_SECRET: undefined };
  return { ...raw, JWT_SECRET: randomBytes(48).toString('base64url') };
}

export function parseEnv(raw: NodeJS.ProcessEnv): Env {
  const result = envSchema.safeParse(withJwtSecret(raw));
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `${i.path.join('.')}: ${i.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration — ${issues}`);
  }
  return result.data;
}

export const env: Env = parseEnv(process.env);
export const isProduction = env.NODE_ENV === 'production';
