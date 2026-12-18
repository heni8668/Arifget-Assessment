import axios, { type AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import type { AuthResult } from '../types/api';

export const API_BASE_URL: string = import.meta.env.VITE_API_URL ?? '/api/v1';

export const api = axios.create({ baseURL: API_BASE_URL, withCredentials: true, timeout: 70_000 });

export interface ApiError {
  status: number;
  code: string;
  message: string;
  details?: Record<string, string[]>;
}

/** Turns any thrown value into the API's error shape, so UI code handles one type. */
export function toApiError(error: unknown): ApiError {
  if (axios.isAxiosError(error) && error.response) {
    const body = error.response.data as { error?: Partial<ApiError> } | undefined;
    return {
      status: error.response.status,
      code: body?.error?.code ?? 'UNKNOWN',
      message: body?.error?.message ?? 'Something went wrong',
      ...(body?.error?.details ? { details: body.error.details } : {}),
    };
  }
  return { status: 0, code: 'NETWORK_ERROR', message: 'Could not reach the server. Check your connection and try again.' };
}

interface AuthHooks {
  getAccessToken: () => string | null;
  /** Obtains a new access token, or throws. */
  refresh: () => Promise<string>;
  onAuthFailure: () => void;
}

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

const isAuthCall = (url = '') => /\/auth\/(login|register|refresh|logout)/.test(url);

/**
 * Adds the bearer token to requests and, on a 401, refreshes the session once and retries.
 * Concurrent 401s share a single refresh, because refresh tokens rotate: two parallel refreshes
 * with the same cookie would look like token theft to the server and end the session.
 */
export function setupAuthInterceptors(instance: AxiosInstance, hooks: AuthHooks): () => void {
  let inflight: Promise<string> | null = null;

  const requestId = instance.interceptors.request.use((config) => {
    const token = hooks.getAccessToken();
    if (token && !config.headers.Authorization) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  const responseId = instance.interceptors.response.use(undefined, async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined;
    if (error.response?.status !== 401 || !config || config._retried || isAuthCall(config.url)) {
      throw error;
    }
    config._retried = true;
    try {
      inflight ??= hooks.refresh().finally(() => {
        inflight = null;
      });
      const token = await inflight;
      config.headers.Authorization = `Bearer ${token}`;
      return instance(config);
    } catch {
      hooks.onAuthFailure();
      throw error;
    }
  });

  return () => {
    instance.interceptors.request.eject(requestId);
    instance.interceptors.response.eject(responseId);
  };
}

/** Plain client for /auth/refresh: it must never pass through the 401 interceptor. */
const refreshClient = axios.create({ baseURL: API_BASE_URL, withCredentials: true, timeout: 70_000 });

let refreshInflight: Promise<AuthResult> | null = null;

/** Single-flight session refresh shared by app start-up and the interceptor. */
export function refreshSession(): Promise<AuthResult> {
  refreshInflight ??= refreshClient
    .post<{ data: AuthResult }>('/auth/refresh')
    .then((res) => res.data.data)
    .finally(() => {
      refreshInflight = null;
    });
  return refreshInflight;
}
