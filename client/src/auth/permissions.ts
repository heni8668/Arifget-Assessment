import type { AuthUser, Permission, Role } from '../types/api';

/**
 * Mirror of server/src/auth/permissions.ts, used only to show or hide UI.
 * The server always enforces access; a test keeps the two maps identical.
 */
export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  client: ['saved:read', 'saved:write', 'review:create'],
  freelancer: ['profile:update:own', 'service:manage:own'],
  admin: ['category:manage', 'freelancer:moderate', 'review:delete'],
};

export function can(user: AuthUser | null | undefined, permission: Permission): boolean {
  return Boolean(user && ROLE_PERMISSIONS[user.role].includes(permission));
}
