import type { Knex } from 'knex';
import { createAdminController } from './controllers/admin.controller';
import { createAuthController } from './controllers/auth.controller';
import { createCategoryController } from './controllers/category.controller';
import { createFreelancerController } from './controllers/freelancer.controller';
import { createMeController } from './controllers/me.controller';
import { createProfileController } from './controllers/profile.controller';
import { createReviewController } from './controllers/review.controller';
import { createCategoryRepository } from './repositories/category.repository';
import { createFreelancerRepository } from './repositories/freelancer.repository';
import { createRefreshTokenRepository } from './repositories/refreshToken.repository';
import { createReviewRepository } from './repositories/review.repository';
import { createSavedRepository } from './repositories/saved.repository';
import { createServiceRepository } from './repositories/service.repository';
import { createSkillRepository } from './repositories/skill.repository';
import { createUserRepository } from './repositories/user.repository';
import { createAdminService } from './services/admin.service';
import { createAuthService } from './services/auth.service';
import { createCategoryService } from './services/category.service';
import { createFreelancerService } from './services/freelancer.service';
import { createProfileService } from './services/profile.service';
import { createReviewService } from './services/review.service';
import { createSavedService } from './services/saved.service';

export function buildRepositories(db: Knex) {
  return {
    categories: createCategoryRepository(db),
    freelancers: createFreelancerRepository(db),
    users: createUserRepository(db),
    refreshTokens: createRefreshTokenRepository(db),
    reviews: createReviewRepository(db),
    saved: createSavedRepository(db),
    services: createServiceRepository(db),
    skills: createSkillRepository(db),
  };
}

export type Repositories = ReturnType<typeof buildRepositories>;

type ErrorClass = abstract new (...args: never[]) => Error;

/**
 * Runs `fn` with repositories bound to one transaction.
 * Errors roll back, except instances of `commitOn`, which commit first and then propagate
 * (used when a failure must still persist a side effect, such as revoking a token family).
 */
export type TransactionRunner = <T>(
  fn: (repos: Repositories) => Promise<T>,
  options?: { commitOn?: ErrorClass },
) => Promise<T>;

export function createTransactionRunner(db: Knex): TransactionRunner {
  return async (fn, options) => {
    const trx = await db.transaction();
    try {
      const result = await fn(buildRepositories(trx));
      await trx.commit();
      return result;
    } catch (err) {
      if (options?.commitOn && err instanceof options.commitOn) await trx.commit();
      else await trx.rollback();
      throw err;
    }
  };
}

/** Composition root: wires repositories -> services -> controllers for one database. */
export function buildContainer(db: Knex) {
  const repos = buildRepositories(db);
  const transaction = createTransactionRunner(db);

  const categoryService = createCategoryService({ categoryRepo: repos.categories });
  const freelancerService = createFreelancerService({ freelancerRepo: repos.freelancers });
  const authService = createAuthService({ repos, transaction });
  const savedService = createSavedService({ repos });
  const reviewService = createReviewService({ repos });
  const profileService = createProfileService({ repos, transaction });
  const adminService = createAdminService({ repos, reviewService });

  return {
    controllers: {
      admin: createAdminController(adminService),
      auth: createAuthController(authService),
      category: createCategoryController(categoryService),
      freelancer: createFreelancerController(freelancerService),
      me: createMeController({ savedService }),
      profile: createProfileController(profileService),
      review: createReviewController(reviewService),
    },
  };
}

export type Container = ReturnType<typeof buildContainer>;
