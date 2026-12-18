import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { useAppSelector } from '../app/store';

/** Login and register are pointless when signed in. */
export function GuestOnly({ children }: { children: ReactNode }) {
  const status = useAppSelector((s) => s.auth.status);
  if (status === 'authenticated') return <Navigate to="/" replace />;
  return children;
}
