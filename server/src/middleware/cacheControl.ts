import type { RequestHandler } from 'express';

/** For public GETs that return the same body to everyone. */
export const publicCache = (): RequestHandler => (_req, res, next) => {
  res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  next();
};

/** For anything personal or authenticated. */
export const noStore = (): RequestHandler => (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
};
