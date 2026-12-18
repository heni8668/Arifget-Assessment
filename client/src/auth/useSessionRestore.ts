import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../app/store';
import { authService } from '../services/auth.service';
import { authenticated, loggedOut, sessionRestoring } from '../store/slices/authSlice';

/** On first load, trades the httpOnly refresh cookie for an in-memory access token (or settles as guest). */
export function useSessionRestore(): void {
  const dispatch = useAppDispatch();
  const status = useAppSelector((s) => s.auth.status);

  useEffect(() => {
    if (status !== 'idle') return;
    dispatch(sessionRestoring());
    // refresh() is single-flight, so StrictMode's double effect still sends one request.
    authService
      .refresh()
      .then((result) => dispatch(authenticated(result)))
      .catch(() => dispatch(loggedOut()));
  }, [dispatch, status]);
}
