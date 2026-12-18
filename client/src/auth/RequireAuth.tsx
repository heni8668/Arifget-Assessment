import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useAppSelector } from '../app/store';
import { PageSpinner } from '../components/ui/Spinner';
import type { Permission } from '../types/api';
import { can } from './permissions';

/**
 * Route guard. UI only: the API enforces the same permission on every request.
 * Guests go to /login?next=…, signed-in users without the permission go to /403.
 */
export function RequireAuth({ permission, children }: { permission?: Permission; children: ReactNode }) {
  const { user, status } = useAppSelector((s) => s.auth);
  const location = useLocation();

  if (status === 'idle' || status === 'restoring') return <PageSpinner label="Checking your session…" />;
  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }
  if (permission && !can(user, permission)) return <Navigate to="/403" replace />;
  return children;
}
