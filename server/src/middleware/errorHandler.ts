import type { ErrorRequestHandler } from 'express';
import { ZodError, z } from 'zod';
import { ApiError } from '../utils/ApiError';
import { logger } from '../utils/logger';

interface ErrorBody {
  error: { code: string; message: string; details?: unknown; stack?: string };
}

export function createErrorHandler({ isProduction }: { isProduction: boolean }): ErrorRequestHandler {
  // Express identifies error handlers by arity, so all four parameters must stay.
  return (err, req, res, _next) => {
    if (err instanceof ApiError) {
      const body: ErrorBody = { error: { code: err.code, message: err.message } };
      if (err.details !== undefined) body.error.details = err.details;
      res.status(err.status).json(body);
      return;
    }

    if (err instanceof ZodError) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid request',
          details: z.flattenError(err).fieldErrors,
        },
      });
      return;
    }

    // body-parser errors carry an HTTP status (e.g. 413 payload too large, 400 bad JSON).
    if (typeof err?.status === 'number' && err.status >= 400 && err.status < 500) {
      const code = err.status === 413 ? 'PAYLOAD_TOO_LARGE' : 'VALIDATION_ERROR';
      res.status(err.status).json({ error: { code, message: err.expose ? err.message : 'Bad request' } });
      return;
    }

    logger.error({ err, method: req.method, url: req.originalUrl }, 'Unhandled error');
    const body: ErrorBody = { error: { code: 'INTERNAL', message: 'Something went wrong' } };
    if (!isProduction && err instanceof Error) body.error.stack = err.stack;
    res.status(500).json(body);
  };
}
