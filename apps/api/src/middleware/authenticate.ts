import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { E } from '../utils/apiResponse.js';
import type { Role } from '../../../../packages/shared/src/roles.ts';

export interface JwtPayload {
  sub:        string;   // user id
  roles:      Role[];
  deptId:     string | null;
  classId:    string | null;
  tokenVer:   number;
  sessionId:  string;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    E.unauthorized(res);
    return;
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload;
    req.user = payload;
    next();
  } catch {
    E.unauthorized(res, 'Token is invalid or expired');
  }
}

export function requireRoles(...roles: Role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) { E.unauthorized(res); return; }
    const hasRole = roles.some(r => req.user!.roles.includes(r));
    if (!hasRole) { E.forbidden(res); return; }
    next();
  };
}
