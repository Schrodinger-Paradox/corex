/**
 * COREX — Role and permission definitions
 * Single source of truth used by both API and Web.
 */

export const ROLES = [
  'SA',   // Super Admin
  'CA',   // Campus Administrator
  'HOD',  // Head of Department
  'FAC',  // Faculty / Staff
  'STU',  // Student
  'SEC',  // Security
  'MNT',  // Maintenance Staff
  'EC',   // Event Coordinator (assigned per event)
  'WRD',  // Warden
] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  SA:  'Super Admin',
  CA:  'Campus Administrator',
  HOD: 'Head of Department',
  FAC: 'Faculty / Staff',
  STU: 'Student',
  SEC: 'Security',
  MNT: 'Maintenance Staff',
  EC:  'Event Coordinator',
  WRD: 'Warden',
};

/** Roles that require TOTP two-factor auth */
export const TOTP_REQUIRED_ROLES: Role[] = ['SA', 'CA'];

/** Token lifetime in seconds per role group */
export const TOKEN_LIFETIME: Record<string, number> = {
  admin:    12 * 60 * 60,  // SA, CA, SEC → 12 hours
  standard: 7 * 24 * 60 * 60, // HOD, FAC, STU, MNT, EC, WRD → 7 days
};

export function refreshLifetime(roles: Role[]): number {
  const isAdmin = roles.some(r => ['SA', 'CA', 'SEC'].includes(r));
  return isAdmin ? TOKEN_LIFETIME.admin : TOKEN_LIFETIME.standard;
}
