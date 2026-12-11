import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { logger } from '../utils/logger.js';
import { fail } from '../utils/apiResponse.js';
import { env } from '../config/env.js';

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof ZodError) {
    const fields: Record<string, string[]> = {};
    for (const issue of err.issues) {
      const key = issue.path.join('.');
      fields[key] = [...(fields[key] ?? []), issue.message];
    }
    fail(res, 422, 'VALIDATION_ERROR', 'Validation failed', fields);
    return;
  }

  if (err instanceof Error) {
    logger.error({ err, url: req.url, method: req.method }, err.message);
  } else {
    logger.error({ err }, 'Unknown error');
  }

  const message = env.isProd ? 'An unexpected error occurred' : String(err);
  fail(res, 500, 'INTERNAL_ERROR', message);
}
