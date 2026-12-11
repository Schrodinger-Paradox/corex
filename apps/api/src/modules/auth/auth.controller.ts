import type { Request, Response } from 'express';
import { env } from '../../config/env.js';
import { ok, created, E } from '../../utils/apiResponse.js';
import * as authService from './auth.service.js';
import type { Role } from '../../../../../packages/shared/src/roles.ts';

// Inlined from @corex/shared
function refreshLifetime(roles: Role[]): number {
  const isAdmin = roles.some(r => ['SA', 'CA', 'SEC'].includes(r));
  return isAdmin ? 12 * 60 * 60 : 7 * 24 * 60 * 60;
}

const COOKIE_OPTIONS = {
  httpOnly:  true,
  secure:    env.isProd,
  sameSite:  'strict' as const,
  path:      '/api/v1/auth',
};

function setRefreshCookie(res: Response, token: string, roles: Role[]) {
  const maxAge = refreshLifetime(roles) * 1000;
  res.cookie('refreshToken', token, { ...COOKIE_OPTIONS, maxAge });
}

function clearRefreshCookie(res: Response) {
  res.clearCookie('refreshToken', COOKIE_OPTIONS);
}

export async function login(req: Request, res: Response) {
  const { loginId, password, totpCode } = req.body;
  const device = req.headers['user-agent'] ?? 'unknown';
  const ip     = req.ip ?? '';

  try {
    const result = await authService.login(loginId, password, totpCode, device, ip);
    setRefreshCookie(res, result.refreshToken, result.user.roles as Role[]);
    return ok(res, {
      accessToken: result.accessToken,
      user:        result.user,
    });
  } catch (err: any) {
    if (err.code === 'TOTP_REQUIRED')     return E.badRequest(res, 'TOTP_REQUIRED');
    if (err.code === 'ACCOUNT_LOCKED')    return E.tooMany(res, 'Account locked for 15 minutes');
    if (err.code === 'SUSPENDED')         return E.forbidden(res, 'Account is suspended');
    if (err.code === 'INVALID_TOTP')      return E.badRequest(res, 'Invalid authenticator code');
    return E.unauthorized(res, 'Invalid credentials');
  }
}

export async function refresh(req: Request, res: Response) {
  const rawToken = req.cookies?.refreshToken;
  if (!rawToken) return E.unauthorized(res, 'No refresh token');

  try {
    const result = await authService.refresh(rawToken, req.ip ?? '');
    // We don't know roles here without a DB hit — reuse existing cookie TTL
    res.cookie('refreshToken', result.refreshToken, { ...COOKIE_OPTIONS });
    return ok(res, { accessToken: result.accessToken });
  } catch (err: any) {
    clearRefreshCookie(res);
    return E.unauthorized(res, 'Session expired — please log in again');
  }
}

export async function logout(req: Request, res: Response) {
  const sessionId = req.user?.sessionId;
  if (sessionId) await authService.logout(sessionId);
  clearRefreshCookie(res);
  return ok(res, null);
}

export async function logoutAll(req: Request, res: Response) {
  if (!req.user) return E.unauthorized(res);
  await authService.logoutAll(req.user.sub);
  clearRefreshCookie(res);
  return ok(res, null);
}

export async function me(req: Request, res: Response) {
  if (!req.user) return E.unauthorized(res);
  return ok(res, {
    id:       req.user.sub,
    roles:    req.user.roles,
    deptId:   req.user.deptId,
    classId:  req.user.classId,
  });
}

export async function forgotPassword(req: Request, res: Response) {
  const { loginId } = req.body;
  await authService.forgotPassword(loginId);
  // Always same response
  return ok(res, { message: 'If that account exists, a reset link has been sent.' });
}

export async function resetPassword(req: Request, res: Response) {
  const { token, newPassword } = req.body;
  try {
    await authService.resetPassword(token, newPassword);
    return ok(res, { message: 'Password updated successfully.' });
  } catch {
    return E.badRequest(res, 'Reset link is invalid or has expired.');
  }
}

export async function changeFirstPassword(req: Request, res: Response) {
  if (!req.user) return E.unauthorized(res);
  const { currentPassword, newPassword } = req.body;
  try {
    await authService.changeFirstPassword(req.user.sub, currentPassword, newPassword);
    return ok(res, { message: 'Password changed.' });
  } catch (err: any) {
    return E.badRequest(res, err.message);
  }
}

export async function setupTotp(req: Request, res: Response) {
  if (!req.user) return E.unauthorized(res);
  const result = await authService.setupTotp(req.user.sub);
  return ok(res, result);
}

export async function verifyTotp(req: Request, res: Response) {
  if (!req.user) return E.unauthorized(res);
  const { code } = req.body;
  try {
    const recoveryCodes = await authService.verifyAndEnableTotp(req.user.sub, code);
    return created(res, { recoveryCodes, message: 'TOTP enabled. Save these recovery codes — they will not be shown again.' });
  } catch (err: any) {
    return E.badRequest(res, err.message);
  }
}
