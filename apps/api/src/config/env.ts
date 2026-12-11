/**
 * Load and validate required environment variables at startup.
 * The process exits with a clear error if any required value is missing or weak.
 */

function require(key: string): string {
  const val = process.env[key];
  if (!val) {
    console.error(`[COREX] Missing required environment variable: ${key}`);
    process.exit(1);
  }
  return val;
}

function requireMinLength(key: string, min: number): string {
  const val = require(key);
  if (val.length < min) {
    console.error(`[COREX] ${key} must be at least ${min} characters (got ${val.length})`);
    process.exit(1);
  }
  return val;
}

export const env = {
  NODE_ENV:            process.env.NODE_ENV ?? 'development',
  PORT:                parseInt(process.env.PORT ?? '4000', 10),
  APP_URL:             process.env.APP_URL ?? 'http://localhost:5173',

  MONGODB_URI:         require('MONGODB_URI'),
  JWT_ACCESS_SECRET:   requireMinLength('JWT_ACCESS_SECRET', 32),
  REFRESH_HASH_SECRET: requireMinLength('REFRESH_HASH_SECRET', 32),
  QR_SIGNING_SECRET:   requireMinLength('QR_SIGNING_SECRET', 32),
  TOTP_ENCRYPTION_KEY: requireMinLength('TOTP_ENCRYPTION_KEY', 32),
  JOB_SECRET:          require('JOB_SECRET'),

  CLOUDINARY_URL:      process.env.CLOUDINARY_URL ?? '',
  BREVO_API_KEY:       process.env.BREVO_API_KEY ?? '',
  MAIL_FROM:           process.env.MAIL_FROM ?? 'noreply@sdnbvc.edu.in',
  MAIL_FROM_NAME:      process.env.MAIL_FROM_NAME ?? 'COREX',

  SMS_PROVIDER:        process.env.SMS_PROVIDER ?? 'mock',
  SMS_API_KEY:         process.env.SMS_API_KEY ?? '',

  isProd: process.env.NODE_ENV === 'production',
  isDev:  process.env.NODE_ENV !== 'production',
} as const;
