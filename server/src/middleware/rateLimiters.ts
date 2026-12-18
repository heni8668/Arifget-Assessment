import type { Request, RequestHandler } from 'express';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import { ApiError } from '../utils/ApiError';

const FIFTEEN_MINUTES = 15 * 60 * 1000;

const handler: RequestHandler = (_req, _res, next) => {
  next(new ApiError(429, 'RATE_LIMITED', 'Too many requests, please try again later'));
};

const clientIp = (req: Request) => ipKeyGenerator(req.ip ?? 'unknown');

/** Built per app instance so tests (and multiple apps) never share counters. */
export function createRateLimiters() {
  return {
    /** Everything under /api: generous, stops floods. */
    global: rateLimit({ windowMs: FIFTEEN_MINUTES, limit: 300, standardHeaders: 'draft-8', legacyHeaders: false, handler }),

    /** Login / register: per IP *and* email, so one attacker cannot lock everyone out and cannot spray one account. */
    auth: rateLimit({
      windowMs: FIFTEEN_MINUTES,
      limit: 10,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      keyGenerator: (req) => `${clientIp(req)}:${String(req.body?.email ?? '').trim().toLowerCase()}`,
      handler,
    }),

    /** Authenticated writes: per user. */
    write: rateLimit({
      windowMs: FIFTEEN_MINUTES,
      limit: 60,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
      keyGenerator: (req) => req.user?.id ?? clientIp(req),
      handler,
    }),
  };
}

export type RateLimiters = ReturnType<typeof createRateLimiters>;
