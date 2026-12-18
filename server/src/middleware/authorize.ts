import type { RequestHandler } from 'express';
import { hasPermission, type Permission } from '../auth/permissions';
import { ApiError } from '../utils/ApiError';

/** Allows the request only if the authenticated user's role grants `permission`. Use after `authenticate`. */
export function authorize(permission: Permission): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) {
      next(ApiError.unauthenticated());
      return;
    }
    next(hasPermission(req.user.role, permission) ? undefined : ApiError.forbidden());
  };
}
