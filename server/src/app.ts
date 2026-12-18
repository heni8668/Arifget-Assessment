import express, { type Express, type Router } from 'express';
import type { Knex } from 'knex';
import { db as defaultDb } from './config/db';
import { isProduction as defaultIsProduction } from './config/env';
import { createErrorHandler } from './middleware/errorHandler';
import { notFound } from './middleware/notFound';
import { requestLogger } from './middleware/requestLogger';
import { apiRoutes } from './routes';

export interface AppDeps {
  db: Knex;
  isProduction: boolean;
  /** Extra routes mounted under /api/v1, used by tests. */
  extraRoutes?: Router;
}

export function createApp(overrides: Partial<AppDeps> = {}): Express {
  const deps: AppDeps = { db: defaultDb, isProduction: defaultIsProduction, ...overrides };
  const app = express();

  app.disable('x-powered-by');
  app.use(requestLogger);
  app.use(express.json());

  app.use('/api/v1', apiRoutes(deps.db));
  if (deps.extraRoutes) app.use('/api/v1', deps.extraRoutes);

  app.use(notFound);
  app.use(createErrorHandler({ isProduction: deps.isProduction }));
  return app;
}
