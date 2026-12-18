import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express, type Router } from 'express';
import helmet from 'helmet';
import type { Knex } from 'knex';
import { db as defaultDb } from './config/db';
import { env, isProduction as defaultIsProduction } from './config/env';
import { createErrorHandler } from './middleware/errorHandler';
import { notFound } from './middleware/notFound';
import { requestLogger } from './middleware/requestLogger';
import { apiRoutes } from './routes';

export interface AppDeps {
  db: Knex;
  isProduction: boolean;
  allowedOrigins: readonly string[];
  /** Extra routes mounted under /api/v1, used by tests. */
  extraRoutes?: Router;
}

export function createApp(overrides: Partial<AppDeps> = {}): Express {
  const deps: AppDeps = {
    db: defaultDb,
    isProduction: defaultIsProduction,
    allowedOrigins: env.CORS_ORIGINS,
    ...overrides,
  };
  const app = express();

  // One proxy hop in front of us (Render / Vercel): trust it for req.ip and req.secure.
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => callback(null, !origin || deps.allowedOrigins.includes(origin)),
      credentials: true,
    }),
  );
  app.use(compression());
  app.use(requestLogger);
  app.use(express.json({ limit: '10kb' }));
  app.use(cookieParser());

  app.use('/api/v1', apiRoutes(deps.db, { allowedOrigins: deps.allowedOrigins }));
  if (deps.extraRoutes) app.use('/api/v1', deps.extraRoutes);

  app.use(notFound);
  app.use(createErrorHandler({ isProduction: deps.isProduction }));
  return app;
}
