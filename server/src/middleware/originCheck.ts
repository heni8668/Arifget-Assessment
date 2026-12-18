import type { RequestHandler } from 'express';
import { ApiError } from '../utils/ApiError';

function isSameHost(origin: string, host: string | undefined): boolean {
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/**
 * CSRF defence for cookie-authenticated endpoints (refresh, logout), on top of SameSite=Strict:
 * a browser always sends Origin on cross-site POSTs, so reject any origin we do not trust.
 */
export function originCheck(allowedOrigins: readonly string[]): RequestHandler {
  return (req, _res, next) => {
    const origin = req.get('origin');
    if (!origin || allowedOrigins.includes(origin)) {
      next();
      return;
    }
    next(isSameHost(origin, req.get('host')) ? undefined : ApiError.forbidden('Cross-site request blocked'));
  };
}
