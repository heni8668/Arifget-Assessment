import { ROLE_PERMISSIONS as SERVER_ROLE_PERMISSIONS } from '../../../server/src/auth/permissions';
import type { AuthUser } from '../types/api';
import { can, ROLE_PERMISSIONS } from './permissions';

const user = (role: AuthUser['role']): AuthUser => ({
  id: '1',
  email: 'x@example.com',
  fullName: 'X',
  role,
  permissions: [...ROLE_PERMISSIONS[role]],
  freelancerSlug: null,
});

describe('client permissions', () => {
  it('matches the server map exactly', () => {
    expect(ROLE_PERMISSIONS).toEqual(SERVER_ROLE_PERMISSIONS);
  });

  it('denies guests everything', () => {
    expect(can(null, 'saved:read')).toBe(false);
  });

  it.each([
    ['client', 'saved:read', true],
    ['freelancer', 'saved:read', false],
    ['freelancer', 'profile:update:own', true],
    ['admin', 'review:delete', true],
    ['admin', 'review:create', false],
  ] as const)('%s can %s: %s', (role, permission, expected) => {
    expect(can(user(role), permission)).toBe(expected);
  });
});
