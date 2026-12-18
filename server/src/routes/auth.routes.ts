import { Router } from 'express';
import type { AuthController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/authenticate';
import { noStore } from '../middleware/cacheControl';
import { originCheck } from '../middleware/originCheck';
import type { RateLimiters } from '../middleware/rateLimiters';
import { validate } from '../middleware/validate';
import { loginSchema, registerSchema } from '../validators/auth.validators';

export function authRoutes(
  controller: AuthController,
  { limiters, allowedOrigins }: { limiters: RateLimiters; allowedOrigins: readonly string[] },
): Router {
  const router = Router();
  router.use(noStore());
  router.post('/register', limiters.auth, validate({ body: registerSchema }), controller.register);
  router.post('/login', limiters.auth, validate({ body: loginSchema }), controller.login);
  router.post('/refresh', originCheck(allowedOrigins), controller.refresh);
  router.post('/logout', originCheck(allowedOrigins), controller.logout);
  router.get('/me', authenticate, controller.me);
  return router;
}
