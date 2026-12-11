import type { Response } from 'express';

export interface ApiSuccess<T> {
  success: true;
  data:    T;
  meta?:   Record<string, unknown>;
}

export interface ApiError {
  success: false;
  error: {
    code:     string;
    message:  string;
    fields?:  Record<string, string[]>;
  };
}

export function ok<T>(res: Response, data: T, meta?: Record<string, unknown>, status = 200) {
  return res.status(status).json({ success: true, data, meta } satisfies ApiSuccess<T>);
}

export function created<T>(res: Response, data: T) {
  return ok(res, data, undefined, 201);
}

export function fail(
  res: Response,
  status: number,
  code: string,
  message: string,
  fields?: Record<string, string[]>,
) {
  return res.status(status).json({
    success: false,
    error: { code, message, fields },
  } satisfies ApiError);
}

export const E = {
  badRequest:    (res: Response, msg: string, fields?: Record<string, string[]>) =>
    fail(res, 400, 'BAD_REQUEST', msg, fields),
  unauthorized:  (res: Response, msg = 'Authentication required') =>
    fail(res, 401, 'UNAUTHORIZED', msg),
  forbidden:     (res: Response, msg = 'You do not have permission to do this') =>
    fail(res, 403, 'FORBIDDEN', msg),
  notFound:      (res: Response, msg = 'Resource not found') =>
    fail(res, 404, 'NOT_FOUND', msg),
  conflict:      (res: Response, msg: string) =>
    fail(res, 409, 'CONFLICT', msg),
  unprocessable: (res: Response, msg: string, fields?: Record<string, string[]>) =>
    fail(res, 422, 'UNPROCESSABLE', msg, fields),
  tooMany:       (res: Response, msg = 'Too many requests') =>
    fail(res, 429, 'TOO_MANY_REQUESTS', msg),
  internal:      (res: Response, msg = 'An unexpected error occurred') =>
    fail(res, 500, 'INTERNAL_ERROR', msg),
};
