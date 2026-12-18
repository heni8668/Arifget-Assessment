import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { ApiError } from '../utils/ApiError';

type Part = 'params' | 'query' | 'body';
type Schemas = Partial<Record<Part, ZodType>>;

/**
 * Validates request parts with zod and stores the parsed values on res.locals
 * (Express 5 makes req.query read-only). Unknown keys are stripped by zod objects.
 * All failing fields are reported together, keyed like "body.email".
 */
export function validate(schemas: Schemas): RequestHandler {
  return (req, res, next) => {
    const details: Record<string, string[]> = {};

    for (const part of ['params', 'query', 'body'] as const) {
      const schema = schemas[part];
      if (!schema) continue;
      const result = schema.safeParse(req[part] ?? {});
      if (result.success) {
        res.locals[part] = result.data;
        continue;
      }
      for (const issue of result.error.issues) {
        const key = [part, ...issue.path.map(String)].join('.');
        (details[key] ??= []).push(issue.message);
      }
    }

    if (Object.keys(details).length) {
      next(ApiError.badRequest('Invalid request', details));
      return;
    }
    next();
  };
}
