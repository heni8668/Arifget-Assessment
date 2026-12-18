import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../app/store';
import { authService, type LoginInput, type RegisterInput } from '../services/auth.service';
import { authenticated, loggedOut } from '../store/slices/authSlice';
import type { AuthUser, Permission } from '../types/api';
import { can as canUser } from './permissions';

export function useAuth() {
  const dispatch = useAppDispatch();
  const queryClient = useQueryClient();
  const { user, status } = useAppSelector((s) => s.auth);

  const login = useCallback(
    async (input: LoginInput): Promise<AuthUser> => {
      const result = await authService.login(input);
      dispatch(authenticated(result));
      return result.user;
    },
    [dispatch],
  );

  const register = useCallback(
    async (input: RegisterInput): Promise<AuthUser> => {
      const result = await authService.register(input);
      dispatch(authenticated(result));
      return result.user;
    },
    [dispatch],
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      dispatch(loggedOut());
      // Drop everything user-specific so the next person on this browser sees nothing of it.
      queryClient.removeQueries({ queryKey: ['me'] });
      queryClient.removeQueries({ queryKey: ['admin'] });
    }
  }, [dispatch, queryClient]);

  const can = useCallback((permission: Permission) => canUser(user, permission), [user]);

  return { user, status, isAuthenticated: status === 'authenticated', can, login, register, logout };
}
