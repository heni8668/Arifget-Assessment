import type { AuthResult, AuthUser } from '../types/api';
import { api, refreshSession } from './apiClient';

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  fullName: string;
  role: 'client' | 'freelancer';
  title?: string;
  categoryId?: number;
}

export const authService = {
  async login(input: LoginInput): Promise<AuthResult> {
    return (await api.post<{ data: AuthResult }>('/auth/login', input)).data.data;
  },
  async register(input: RegisterInput): Promise<AuthResult> {
    return (await api.post<{ data: AuthResult }>('/auth/register', input)).data.data;
  },
  refresh: refreshSession,
  async logout(): Promise<void> {
    await api.post('/auth/logout');
  },
  async me(): Promise<AuthUser> {
    return (await api.get<{ data: AuthUser }>('/auth/me')).data.data;
  },
};
