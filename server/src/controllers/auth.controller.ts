import type { RequestHandler } from 'express';
import { clearRefreshCookie, REFRESH_COOKIE, setRefreshCookie } from '../config/cookies';
import type { AuthService } from '../services/auth.service';
import { ApiError } from '../utils/ApiError';
import type { LoginInput, RegisterInput } from '../validators/auth.validators';

export function createAuthController(authService: AuthService) {
  const register: RequestHandler = async (_req, res) => {
    const { result, refreshToken } = await authService.register(res.locals.body as RegisterInput);
    setRefreshCookie(res, refreshToken);
    res.status(201).json({ data: result });
  };

  const login: RequestHandler = async (_req, res) => {
    const { result, refreshToken } = await authService.login(res.locals.body as LoginInput);
    setRefreshCookie(res, refreshToken);
    res.json({ data: result });
  };

  const refresh: RequestHandler = async (req, res) => {
    const raw: string | undefined = req.cookies?.[REFRESH_COOKIE];
    try {
      if (!raw) throw ApiError.unauthenticated('No active session');
      const { result, refreshToken } = await authService.refresh(raw);
      setRefreshCookie(res, refreshToken);
      res.json({ data: result });
    } catch (err) {
      clearRefreshCookie(res);
      throw err;
    }
  };

  const logout: RequestHandler = async (req, res) => {
    await authService.logout(req.cookies?.[REFRESH_COOKIE]);
    clearRefreshCookie(res);
    res.status(204).end();
  };

  const me: RequestHandler = async (req, res) => {
    res.json({ data: await authService.me(req.user!.id) });
  };

  return { register, login, refresh, logout, me };
}

export type AuthController = ReturnType<typeof createAuthController>;
