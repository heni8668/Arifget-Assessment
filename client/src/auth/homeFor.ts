import type { AuthUser } from '../types/api';

/** Where each role lands after signing in, and their main navigation link. */
export function roleLink(user: AuthUser): { to: string; label: string } {
  switch (user.role) {
    case 'client':
      return { to: '/saved', label: 'Saved' };
    case 'freelancer':
      return { to: '/dashboard/profile', label: 'My profile' };
    case 'admin':
      return { to: '/admin', label: 'Admin' };
  }
}
