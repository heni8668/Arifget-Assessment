import type { Role } from '../types/auth';

export type { Role };

export const ALL_PERMISSIONS = [
  'saved:read',
  'saved:write',
  'review:create',
  'profile:update:own',
  'service:manage:own',
  'category:manage',
  'freelancer:moderate',
  'review:delete',
] as const;

export type Permission = (typeof ALL_PERMISSIONS)[number];

/**
 * The single source of truth for role-based access control.
 * Guests (no token) have no permissions; public reads need none.
 * Mirrored on the client in client/src/auth/permissions.ts (kept in sync by a test).
 */
export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  client: ['saved:read', 'saved:write', 'review:create'],
  freelancer: ['profile:update:own', 'service:manage:own'],
  admin: ['category:manage', 'freelancer:moderate', 'review:delete'],
};

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function permissionsFor(role: Role): Permission[] {
  return [...ROLE_PERMISSIONS[role]];
}
