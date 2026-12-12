import crypto from 'node:crypto';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { authenticator } from 'otplib';
import mongoose from 'mongoose';
import { UserModel } from './user.model.js';
import { SessionModel } from './session.model.js';
import { PasswordResetModel } from './passwordReset.model.js';
import { env } from '../../config/env.js';
import { logger } from '../../utils/logger.js';
import type { Role } from '../../../../../packages/shared/src/roles.ts';
import type { JwtPayload } from '../../middleware/authenticate.js';

// Inlined from @corex/shared to avoid ESM resolution issues with tsx + workspaces
function refreshLifetime(roles: Role[]): number {
  const isAdmin = roles.some(r => ['SA', 'CA', 'SEC'].includes(r));
  return isAdmin ? 12 * 60 * 60 : 7 * 24 * 60 * 60;
}

const ACCESS_TTL  = 15 * 60; // 15 minutes
const LOCK_WINDOW  = 5 * 60 * 1000;  // 5 min (demo-friendly)
const MAX_ATTEMPTS = 10;              // 10 attempts before lock

// ── Token helpers ───────────────────────────────────────────────────────────

export function signAccessToken(payload: JwtPayload): string {
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, { expiresIn: ACCESS_TTL });
}

function hashToken(token: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(token).digest('hex');
}

// ── Login ───────────────────────────────────────────────────────────────────

export async function login(
  loginId: string,
  password: string,
  totpCode: string | undefined,
  device: string,
  ip: string,
) {
  const user = await UserModel.findOne({
    $or: [
      { loginId: loginId.toLowerCase() },
      { email:   loginId.toLowerCase() },
    ],
  }).select('+passwordHash +totpSecret');

  // Always run a hash verify to prevent timing attacks even if user not found
  const dummyHash = '$argon2id$v=19$m=65536,t=3,p=4$dummysalt$dummyhash';
  const passwordToCheck = user?.passwordHash ?? dummyHash;

  let passwordOk = false;
  try {
    passwordOk = await argon2.verify(passwordToCheck, password);
  } catch {
    passwordOk = false;
  }

  if (!user || !passwordOk) {
    if (user) {
      // Track failed attempts
      const now = Date.now();
      const isLocked = user.lockUntil && user.lockUntil.getTime() > now;
      if (!isLocked) {
        const attempts = user.loginAttempts + 1;
        const update: Record<string, unknown> = { loginAttempts: attempts };
        if (attempts >= MAX_ATTEMPTS) {
          update.lockUntil = new Date(now + LOCK_WINDOW);
        }
        await UserModel.updateOne({ _id: user._id }, { $set: update });
      }
    }
    throw Object.assign(new Error('Invalid credentials'), { code: 'INVALID_CREDENTIALS' });
  }

  if (user.lockUntil && user.lockUntil.getTime() > Date.now()) {
    throw Object.assign(new Error('Account is temporarily locked'), { code: 'ACCOUNT_LOCKED' });
  }

  if (user.status === 'suspended') {
    throw Object.assign(new Error('Account is suspended'), { code: 'SUSPENDED' });
  }

  if (user.status === 'left' || user.status === 'alumni') {
    throw Object.assign(new Error('Account is inactive'), { code: 'INACTIVE' });
  }

  // TOTP check for SA / CA
  const needsTotp = user.roles.some((r: Role) => ['SA', 'CA'].includes(r));
  if (needsTotp && user.totpEnabled) {
    if (!totpCode) {
      throw Object.assign(new Error('TOTP code required'), { code: 'TOTP_REQUIRED' });
    }
    const secret = decryptTotp(user.totpSecret!);
    const valid = authenticator.verify({ token: totpCode, secret });
    if (!valid) {
      throw Object.assign(new Error('Invalid TOTP code'), { code: 'INVALID_TOTP' });
    }
  }

  // Reset login attempts
  await UserModel.updateOne({ _id: user._id }, { $set: { loginAttempts: 0, lockUntil: null } });

  // Create session
  const refreshToken = crypto.randomBytes(48).toString('hex');
  const familyId     = crypto.randomUUID();
  const ttl          = refreshLifetime(user.roles as Role[]);

  await SessionModel.create({
    userId:      user._id,
    refreshHash: hashToken(refreshToken, env.REFRESH_HASH_SECRET),
    familyId,
    expiresAt:   new Date(Date.now() + ttl * 1000),
    device,
  });

  const payload: JwtPayload = {
    sub:       String(user._id),
    roles:     user.roles as Role[],
    deptId:    user.departmentId ? String(user.departmentId) : null,
    classId:   user.classId ? String(user.classId) : null,
    tokenVer:  user.tokenVersion,
    sessionId: familyId,
  };

  logger.info({ userId: user._id, ip }, 'User logged in');

  return {
    accessToken:    signAccessToken(payload),
    refreshToken,
    mustChangePassword: user.mustChangePassword,
    user: {
      id:     String(user._id),
      name:   user.name,
      email:  user.email,
      roles:  user.roles,
      mustChangePassword: user.mustChangePassword,
    },
  };
}

// ── Refresh ─────────────────────────────────────────────────────────────────

export async function refresh(rawToken: string, ip: string) {
  const tokenHash = hashToken(rawToken, env.REFRESH_HASH_SECRET);
  const session   = await SessionModel.findOne({ refreshHash: tokenHash }).select('+refreshHash');

  if (!session) {
    // Token not found — may be a reuse attack; can't identify family from hash alone
    throw Object.assign(new Error('Invalid refresh token'), { code: 'INVALID_TOKEN' });
  }

  if (session.revokedAt || session.expiresAt < new Date()) {
    // Reuse detected — revoke entire family
    await SessionModel.updateMany(
      { familyId: session.familyId },
      { $set: { revokedAt: new Date() } },
    );
    logger.warn({ familyId: session.familyId, ip }, 'Refresh token reuse detected — family revoked');
    throw Object.assign(new Error('Session revoked'), { code: 'SESSION_REVOKED' });
  }

  const user = await UserModel.findById(session.userId);
  if (!user || user.status !== 'active') {
    throw Object.assign(new Error('User not found or inactive'), { code: 'UNAUTHORIZED' });
  }

  // Rotate: revoke old, issue new
  const newRefreshToken = crypto.randomBytes(48).toString('hex');
  const ttl             = refreshLifetime(user.roles as Role[]);

  await session.updateOne({ $set: { revokedAt: new Date() } });
  await SessionModel.create({
    userId:      user._id,
    refreshHash: hashToken(newRefreshToken, env.REFRESH_HASH_SECRET),
    familyId:    session.familyId,
    expiresAt:   new Date(Date.now() + ttl * 1000),
    device:      session.device,
  });

  const payload: JwtPayload = {
    sub:       String(user._id),
    roles:     user.roles as Role[],
    deptId:    user.departmentId ? String(user.departmentId) : null,
    classId:   user.classId ? String(user.classId) : null,
    tokenVer:  user.tokenVersion,
    sessionId: session.familyId,
  };

  return { accessToken: signAccessToken(payload), refreshToken: newRefreshToken };
}

// ── Logout ───────────────────────────────────────────────────────────────────

export async function logout(familyId: string): Promise<void> {
  await SessionModel.updateOne({ familyId }, { $set: { revokedAt: new Date() } });
}

export async function logoutAll(userId: string): Promise<void> {
  await SessionModel.updateMany(
    { userId: new mongoose.Types.ObjectId(userId), revokedAt: null },
    { $set: { revokedAt: new Date() } },
  );
  await UserModel.updateOne({ _id: userId }, { $inc: { tokenVersion: 1 } });
}

// ── Password reset ───────────────────────────────────────────────────────────

export async function forgotPassword(loginId: string): Promise<void> {
  // Same response whether or not account exists
  const user = await UserModel.findOne({
    $or: [{ loginId: loginId.toLowerCase() }, { email: loginId.toLowerCase() }],
  });
  if (!user) return;

  const token     = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  await PasswordResetModel.create({
    userId:    user._id,
    tokenHash,
    expiresAt: new Date(Date.now() + 30 * 60 * 1000), // 30 min
  });

  // TODO: send email via Brevo
  logger.info({ userId: user._id }, `Password reset token: ${token}`);
}

export async function resetPassword(token: string, newPassword: string): Promise<void> {
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const record = await PasswordResetModel.findOne({
    tokenHash,
    usedAt:    null,
    expiresAt: { $gt: new Date() },
  });
  if (!record) throw Object.assign(new Error('Invalid or expired token'), { code: 'INVALID_TOKEN' });

  const hash = await argon2.hash(newPassword, { type: argon2.argon2id });
  await UserModel.updateOne(
    { _id: record.userId },
    { $set: { passwordHash: hash, mustChangePassword: false, loginAttempts: 0, lockUntil: null },
      $inc: { tokenVersion: 1 } },
  );
  await record.updateOne({ $set: { usedAt: new Date() } });
}

// ── First-login password change ──────────────────────────────────────────────

export async function changeFirstPassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
  const user = await UserModel.findById(userId).select('+passwordHash');
  if (!user) throw new Error('User not found');

  const ok = await argon2.verify(user.passwordHash, currentPassword);
  if (!ok) throw Object.assign(new Error('Current password is incorrect'), { code: 'INVALID_CREDENTIALS' });

  const hash = await argon2.hash(newPassword, { type: argon2.argon2id });
  await UserModel.updateOne(
    { _id: userId },
    { $set: { passwordHash: hash, mustChangePassword: false }, $inc: { tokenVersion: 1 } },
  );
}

// ── TOTP ──────────────────────────────────────────────────────────────────────

export function decryptTotp(encrypted: string): string {
  const key    = Buffer.from(env.TOTP_ENCRYPTION_KEY.slice(0, 64), 'hex');
  const [ivHex, authTagHex, ciphertext] = encrypted.split(':');
  const iv      = Buffer.from(ivHex!, 'hex');
  const authTag = Buffer.from(authTagHex!, 'hex');
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);
  return decipher.update(ciphertext!, 'hex', 'utf8') + decipher.final('utf8');
}

export function encryptTotp(secret: string): string {
  const key    = Buffer.from(env.TOTP_ENCRYPTION_KEY.slice(0, 64), 'hex');
  const iv     = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = cipher.update(secret, 'utf8', 'hex') + cipher.final('hex');
  const authTag   = cipher.getAuthTag().toString('hex');
  return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}

export async function setupTotp(userId: string): Promise<{ secret: string; otpauthUrl: string }> {
  const user   = await UserModel.findById(userId);
  if (!user) throw new Error('User not found');

  const secret     = authenticator.generateSecret();
  const otpauthUrl = authenticator.keyuri(user.email, 'COREX SDNB', secret);
  const encrypted  = encryptTotp(secret);

  await UserModel.updateOne({ _id: userId }, { $set: { totpSecret: encrypted } });
  return { secret, otpauthUrl };
}

export async function verifyAndEnableTotp(userId: string, code: string): Promise<string[]> {
  const user = await UserModel.findById(userId).select('+totpSecret');
  if (!user?.totpSecret) throw new Error('TOTP not set up');

  const secret = decryptTotp(user.totpSecret);
  if (!authenticator.verify({ token: code, secret })) {
    throw Object.assign(new Error('Invalid TOTP code'), { code: 'INVALID_TOTP' });
  }

  // Generate recovery codes
  const codes    = Array.from({ length: 8 }, () => crypto.randomBytes(5).toString('hex'));
  const hashed   = await Promise.all(codes.map(c => argon2.hash(c, { type: argon2.argon2id })));

  await UserModel.updateOne(
    { _id: userId },
    { $set: { totpEnabled: true, totpRecoveryCodes: hashed } },
  );
  return codes; // shown once to the user
}
