import type { CookieOptions, Response } from 'express';
import { REFRESH_TOKEN_TTL_MS } from '../auth/tokens';
import { env } from './env';

export const REFRESH_COOKIE = 'rt';

const baseOptions: CookieOptions = {
  httpOnly: true, // never readable from JavaScript
  secure: env.COOKIE_SECURE,
  sameSite: 'strict', // never sent on cross-site requests
  path: '/api/v1/auth', // only sent to the refresh/logout endpoints
};

export function setRefreshCookie(res: Response, token: string): void {
  res.cookie(REFRESH_COOKIE, token, { ...baseOptions, maxAge: REFRESH_TOKEN_TTL_MS });
}

export function clearRefreshCookie(res: Response): void {
  res.clearCookie(REFRESH_COOKIE, baseOptions);
}
