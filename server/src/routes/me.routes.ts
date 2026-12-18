import { Router } from 'express';
import type { MeController } from '../controllers/me.controller';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { noStore } from '../middleware/cacheControl';
import type { RateLimiters } from '../middleware/rateLimiters';
import { validate } from '../middleware/validate';
import { freelancerIdParamsSchema } from '../validators/review.validators';

export function meRoutes(controllers: { me: MeController }, { limiters }: { limiters: RateLimiters }): Router {
  const router = Router();
  router.use(authenticate, noStore());

  router.get('/saved', authorize('saved:read'), controllers.me.listSaved);
  router.put(
    '/saved/:freelancerId',
    authorize('saved:write'),
    limiters.write,
    validate({ params: freelancerIdParamsSchema }),
    controllers.me.save,
  );
  router.delete(
    '/saved/:freelancerId',
    authorize('saved:write'),
    limiters.write,
    validate({ params: freelancerIdParamsSchema }),
    controllers.me.unsave,
  );
  return router;
}
