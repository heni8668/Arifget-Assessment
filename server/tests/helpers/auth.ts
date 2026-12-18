import type { Express } from 'express';
import request, { type Response } from 'supertest';
import { DEMO_PASSWORD } from '../../src/db/seeds/data/clients';

export { DEMO_PASSWORD };

export const DEMO = {
  admin: 'admin@demo.example.com',
  client: 'client@demo.example.com',
  freelancer: 'freelancer@demo.example.com',
} as const;

/** The raw `rt=...` pair from a Set-Cookie header, ready to send back as a Cookie header. */
export function refreshCookie(res: Response): string | undefined {
  const raw = res.headers['set-cookie'] as unknown as string[] | undefined;
  return raw?.find((c) => c.startsWith('rt='))?.split(';')[0];
}

export function setCookieHeader(res: Response): string {
  const raw = res.headers['set-cookie'] as unknown as string[] | undefined;
  return raw?.find((c) => c.startsWith('rt=')) ?? '';
}

export async function login(app: Express, email: string, password = DEMO_PASSWORD) {
  const res = await request(app).post('/api/v1/auth/login').send({ email, password });
  if (res.status !== 200) throw new Error(`login failed for ${email}: ${res.status} ${JSON.stringify(res.body)}`);
  return { token: res.body.data.accessToken as string, cookie: refreshCookie(res)!, user: res.body.data.user };
}
