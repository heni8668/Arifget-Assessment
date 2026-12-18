import type { Request, RequestHandler } from 'express';
import { verifyAccessToken } from '../auth/tokens';
import { ApiError } from '../utils/ApiError';

function bearerToken(req: Request): string | undefined {
  const header = req.get('authorization');
  if (!header?.startsWith('Bearer ')) return undefined;
  return header.slice('Bearer '.length).trim() || undefined;
}

/** Requires a valid access token and sets req.user. */
export const authenticate: RequestHandler = (req, _res, next) => {
  const token = bearerToken(req);
  if (!token) {
    next(ApiError.unauthenticated());
    return;
  }
  const claims = verifyAccessToken(token);
  req.user = { id: claims.sub, role: claims.role };
  next();
};

/** Sets req.user when a valid token is present; otherwise continues as a guest. */
export const optionalAuthenticate: RequestHandler = (req, _res, next) => {
  const token = bearerToken(req);
  if (token) {
    try {
      const claims = verifyAccessToken(token);
      req.user = { id: claims.sub, role: claims.role };
    } catch {
      // An expired token on a public page should not break the page.
    }
  }
  next();
};
