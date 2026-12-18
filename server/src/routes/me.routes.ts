import { Router } from 'express';
import type { MeController } from '../controllers/me.controller';
import type { ProfileController } from '../controllers/profile.controller';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { noStore } from '../middleware/cacheControl';
import type { RateLimiters } from '../middleware/rateLimiters';
import { validate } from '../middleware/validate';
import {
  createServiceSchema,
  serviceIdParamsSchema,
  setSkillsSchema,
  updateProfileSchema,
  updateServiceSchema,
} from '../validators/profile.validators';
import { freelancerIdParamsSchema } from '../validators/review.validators';

export function meRoutes(
  controllers: { me: MeController; profile: ProfileController },
  { limiters }: { limiters: RateLimiters },
): Router {
  const { profile } = controllers;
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

  // Freelancer self-service: every route acts on the caller's own profile only.
  router.get('/profile', authorize('profile:update:own'), profile.get);
  router.patch(
    '/profile',
    authorize('profile:update:own'),
    limiters.write,
    validate({ body: updateProfileSchema }),
    profile.update,
  );
  router.put(
    '/profile/skills',
    authorize('profile:update:own'),
    limiters.write,
    validate({ body: setSkillsSchema }),
    profile.setSkills,
  );
  router.post(
    '/services',
    authorize('service:manage:own'),
    limiters.write,
    validate({ body: createServiceSchema }),
    profile.createService,
  );
  router.patch(
    '/services/:id',
    authorize('service:manage:own'),
    limiters.write,
    validate({ params: serviceIdParamsSchema, body: updateServiceSchema }),
    profile.updateService,
  );
  router.delete(
    '/services/:id',
    authorize('service:manage:own'),
    limiters.write,
    validate({ params: serviceIdParamsSchema }),
    profile.deleteService,
  );
  return router;
}
