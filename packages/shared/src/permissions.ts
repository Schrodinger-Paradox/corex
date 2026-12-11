/**
 * COREX — Permission matrix
 *
 * Perm codes:
 *   M  manage  (create + view + edit + archive)
 *   A  approve / reject
 *   C  create
 *   V  view
 *   X  act / resolve / scan
 *   -  no access
 *
 * Scope codes:
 *   own        only the user's own records
 *   class      the user's advisee class
 *   dept       the user's department
 *   assigned   records explicitly assigned to this user
 *   campus     all records on campus
 */

import type { Role } from './roles.js';

export type Perm  = 'M' | 'A' | 'C' | 'V' | 'X' | '-';
export type Scope = 'own' | 'class' | 'dept' | 'assigned' | 'campus';

export interface PermissionRule {
  resource: string;
  role:     Role;
  perm:     Perm;
  scope:    Scope;
  note?:    string;
}

export const PERMISSION_MATRIX: PermissionRule[] = [
  // ── Users & roles ────────────────────────────────────────────────────────
  { resource: 'users',       role: 'SA',  perm: 'M', scope: 'campus' },
  { resource: 'users',       role: 'CA',  perm: 'V', scope: 'campus' },
  { resource: 'users',       role: 'HOD', perm: 'V', scope: 'dept',   note: 'own dept only' },
  { resource: 'users',       role: 'FAC', perm: '-', scope: 'own' },
  { resource: 'users',       role: 'STU', perm: '-', scope: 'own' },
  { resource: 'users',       role: 'SEC', perm: '-', scope: 'own' },
  { resource: 'users',       role: 'MNT', perm: '-', scope: 'own' },
  { resource: 'users',       role: 'EC',  perm: '-', scope: 'own' },
  { resource: 'users',       role: 'WRD', perm: '-', scope: 'own' },

  // ── HOD & staff directory ─────────────────────────────────────────────────
  { resource: 'directory',   role: 'SA',  perm: 'M', scope: 'campus' },
  { resource: 'directory',   role: 'CA',  perm: 'M', scope: 'campus' },
  { resource: 'directory',   role: 'HOD', perm: 'V', scope: 'campus' },
  { resource: 'directory',   role: 'FAC', perm: 'V', scope: 'campus' },
  { resource: 'directory',   role: 'STU', perm: 'V', scope: 'campus', note: 'limited fields' },
  { resource: 'directory',   role: 'SEC', perm: 'V', scope: 'campus', note: 'limited fields' },
  { resource: 'directory',   role: 'MNT', perm: 'V', scope: 'campus', note: 'limited fields' },
  { resource: 'directory',   role: 'EC',  perm: 'V', scope: 'campus' },
  { resource: 'directory',   role: 'WRD', perm: 'V', scope: 'campus' },

  // ── Latecomer entry ───────────────────────────────────────────────────────
  { resource: 'latecomers',  role: 'SA',  perm: 'M', scope: 'campus' },
  { resource: 'latecomers',  role: 'CA',  perm: 'M', scope: 'campus' },
  { resource: 'latecomers',  role: 'HOD', perm: 'V', scope: 'dept' },
  { resource: 'latecomers',  role: 'FAC', perm: 'C', scope: 'class',  note: 'C + V own class' },
  { resource: 'latecomers',  role: 'STU', perm: 'V', scope: 'own' },
  { resource: 'latecomers',  role: 'SEC', perm: 'C', scope: 'campus', note: 'C + V today' },
  { resource: 'latecomers',  role: 'MNT', perm: '-', scope: 'own' },
  { resource: 'latecomers',  role: 'EC',  perm: '-', scope: 'own' },
  { resource: 'latecomers',  role: 'WRD', perm: '-', scope: 'own' },

  // ── ID card collect / return ───────────────────────────────────────────────
  { resource: 'idcards',     role: 'SA',  perm: 'M', scope: 'campus' },
  { resource: 'idcards',     role: 'CA',  perm: 'M', scope: 'campus' },
  { resource: 'idcards',     role: 'HOD', perm: 'V', scope: 'dept' },
  { resource: 'idcards',     role: 'FAC', perm: 'V', scope: 'class' },
  { resource: 'idcards',     role: 'STU', perm: 'V', scope: 'own' },
  { resource: 'idcards',     role: 'SEC', perm: 'X', scope: 'campus' },
  { resource: 'idcards',     role: 'MNT', perm: '-', scope: 'own' },
  { resource: 'idcards',     role: 'EC',  perm: '-', scope: 'own' },
  { resource: 'idcards',     role: 'WRD', perm: '-', scope: 'own' },

  // ── Rooms ─────────────────────────────────────────────────────────────────
  { resource: 'rooms',       role: 'SA',  perm: 'M', scope: 'campus' },
  { resource: 'rooms',       role: 'CA',  perm: 'M', scope: 'campus' },
  { resource: 'rooms',       role: 'HOD', perm: 'V', scope: 'campus' },
  { resource: 'rooms',       role: 'FAC', perm: 'V', scope: 'campus' },
  { resource: 'rooms',       role: 'STU', perm: 'V', scope: 'campus', note: 'limited fields' },
  { resource: 'rooms',       role: 'SEC', perm: 'V', scope: 'campus' },
  { resource: 'rooms',       role: 'MNT', perm: 'V', scope: 'campus' },
  { resource: 'rooms',       role: 'EC',  perm: 'V', scope: 'campus' },
  { resource: 'rooms',       role: 'WRD', perm: 'V', scope: 'campus' },

  // ── Hall bookings ─────────────────────────────────────────────────────────
  { resource: 'bookings',    role: 'SA',  perm: 'M', scope: 'campus' },
  { resource: 'bookings',    role: 'CA',  perm: 'A', scope: 'campus', note: 'final approval' },
  { resource: 'bookings',    role: 'HOD', perm: 'C', scope: 'dept',   note: 'C + dept approval' },
  { resource: 'bookings',    role: 'FAC', perm: 'C', scope: 'own' },
  { resource: 'bookings',    role: 'STU', perm: '-', scope: 'own' },
  { resource: 'bookings',    role: 'SEC', perm: '-', scope: 'own' },
  { resource: 'bookings',    role: 'MNT', perm: '-', scope: 'own' },
  { resource: 'bookings',    role: 'EC',  perm: 'C', scope: 'assigned' },
  { resource: 'bookings',    role: 'WRD', perm: '-', scope: 'own' },

  // ── Gate passes (day scholars + hostellers) ───────────────────────────────
  { resource: 'gatepasses',  role: 'SA',  perm: 'M', scope: 'campus' },
  { resource: 'gatepasses',  role: 'CA',  perm: 'A', scope: 'campus', note: 'override' },
  { resource: 'gatepasses',  role: 'HOD', perm: 'A', scope: 'dept' },
  { resource: 'gatepasses',  role: 'FAC', perm: 'A', scope: 'class',  note: 'advisee only' },
  { resource: 'gatepasses',  role: 'STU', perm: 'C', scope: 'own' },
  { resource: 'gatepasses',  role: 'SEC', perm: 'X', scope: 'campus' },
  { resource: 'gatepasses',  role: 'MNT', perm: '-', scope: 'own' },
  { resource: 'gatepasses',  role: 'EC',  perm: '-', scope: 'own' },
  { resource: 'gatepasses',  role: 'WRD', perm: '-', scope: 'own' },

  // ── Hostel leave requests (warden flow) ───────────────────────────────────
  { resource: 'hostelleave', role: 'SA',  perm: 'M', scope: 'campus' },
  { resource: 'hostelleave', role: 'CA',  perm: 'V', scope: 'campus' },
  { resource: 'hostelleave', role: 'HOD', perm: '-', scope: 'own' },
  { resource: 'hostelleave', role: 'FAC', perm: '-', scope: 'own' },
  { resource: 'hostelleave', role: 'STU', perm: 'C', scope: 'own',    note: 'hostellers only' },
  { resource: 'hostelleave', role: 'SEC', perm: 'X', scope: 'campus', note: 'scan on exit/return' },
  { resource: 'hostelleave', role: 'MNT', perm: '-', scope: 'own' },
  { resource: 'hostelleave', role: 'EC',  perm: '-', scope: 'own' },
  { resource: 'hostelleave', role: 'WRD', perm: 'A', scope: 'campus' },

  // ── Events ────────────────────────────────────────────────────────────────
  { resource: 'events',      role: 'SA',  perm: 'M', scope: 'campus' },
  { resource: 'events',      role: 'CA',  perm: 'M', scope: 'campus' },
  { resource: 'events',      role: 'HOD', perm: 'A', scope: 'dept' },
  { resource: 'events',      role: 'FAC', perm: 'C', scope: 'dept' },
  { resource: 'events',      role: 'STU', perm: '-', scope: 'own' },
  { resource: 'events',      role: 'SEC', perm: '-', scope: 'own' },
  { resource: 'events',      role: 'MNT', perm: '-', scope: 'own' },
  { resource: 'events',      role: 'EC',  perm: 'C', scope: 'assigned' },
  { resource: 'events',      role: 'WRD', perm: '-', scope: 'own' },

  // ── Event registration ────────────────────────────────────────────────────
  { resource: 'eventregs',   role: 'SA',  perm: 'V', scope: 'campus' },
  { resource: 'eventregs',   role: 'CA',  perm: 'V', scope: 'campus' },
  { resource: 'eventregs',   role: 'HOD', perm: 'V', scope: 'dept' },
  { resource: 'eventregs',   role: 'FAC', perm: 'C', scope: 'campus' },
  { resource: 'eventregs',   role: 'STU', perm: 'C', scope: 'own',    note: 'register self' },
  { resource: 'eventregs',   role: 'SEC', perm: '-', scope: 'own' },
  { resource: 'eventregs',   role: 'MNT', perm: '-', scope: 'own' },
  { resource: 'eventregs',   role: 'EC',  perm: 'M', scope: 'assigned' },
  { resource: 'eventregs',   role: 'WRD', perm: '-', scope: 'own' },

  // ── Certificates ──────────────────────────────────────────────────────────
  { resource: 'certificates',role: 'SA',  perm: 'M', scope: 'campus' },
  { resource: 'certificates',role: 'CA',  perm: 'V', scope: 'campus' },
  { resource: 'certificates',role: 'HOD', perm: 'A', scope: 'dept',   note: 'approve before issue' },
  { resource: 'certificates',role: 'FAC', perm: 'V', scope: 'dept' },
  { resource: 'certificates',role: 'STU', perm: 'V', scope: 'own' },
  { resource: 'certificates',role: 'SEC', perm: '-', scope: 'own' },
  { resource: 'certificates',role: 'MNT', perm: '-', scope: 'own' },
  { resource: 'certificates',role: 'EC',  perm: 'X', scope: 'assigned' },
  { resource: 'certificates',role: 'WRD', perm: '-', scope: 'own' },

  // ── Complaints ────────────────────────────────────────────────────────────
  { resource: 'complaints',  role: 'SA',  perm: 'M', scope: 'campus' },
  { resource: 'complaints',  role: 'CA',  perm: 'M', scope: 'campus' },
  { resource: 'complaints',  role: 'HOD', perm: 'M', scope: 'dept' },
  { resource: 'complaints',  role: 'FAC', perm: 'C', scope: 'campus' },
  { resource: 'complaints',  role: 'STU', perm: '-', scope: 'own',    note: 'off by default; SA toggle' },
  { resource: 'complaints',  role: 'SEC', perm: 'C', scope: 'campus' },
  { resource: 'complaints',  role: 'MNT', perm: 'X', scope: 'assigned' },
  { resource: 'complaints',  role: 'EC',  perm: 'C', scope: 'campus' },
  { resource: 'complaints',  role: 'WRD', perm: 'C', scope: 'campus' },

  // ── Attendance ────────────────────────────────────────────────────────────
  { resource: 'attendance',  role: 'SA',  perm: 'M', scope: 'campus' },
  { resource: 'attendance',  role: 'CA',  perm: 'V', scope: 'campus' },
  { resource: 'attendance',  role: 'HOD', perm: 'A', scope: 'dept',   note: 'approve corrections' },
  { resource: 'attendance',  role: 'FAC', perm: 'C', scope: 'class',  note: 'own classes; 48h lock' },
  { resource: 'attendance',  role: 'STU', perm: 'V', scope: 'own' },
  { resource: 'attendance',  role: 'SEC', perm: '-', scope: 'own' },
  { resource: 'attendance',  role: 'MNT', perm: '-', scope: 'own' },
  { resource: 'attendance',  role: 'EC',  perm: '-', scope: 'own' },
  { resource: 'attendance',  role: 'WRD', perm: '-', scope: 'own' },

  // ── On-duty (OD) ─────────────────────────────────────────────────────────
  { resource: 'od',          role: 'SA',  perm: 'M', scope: 'campus' },
  { resource: 'od',          role: 'CA',  perm: 'V', scope: 'campus' },
  { resource: 'od',          role: 'HOD', perm: 'A', scope: 'dept' },
  { resource: 'od',          role: 'FAC', perm: 'A', scope: 'class',  note: 'advisee only' },
  { resource: 'od',          role: 'STU', perm: 'C', scope: 'own' },
  { resource: 'od',          role: 'SEC', perm: '-', scope: 'own' },
  { resource: 'od',          role: 'MNT', perm: '-', scope: 'own' },
  { resource: 'od',          role: 'EC',  perm: 'C', scope: 'assigned', note: 'bulk OD for participants' },
  { resource: 'od',          role: 'WRD', perm: '-', scope: 'own' },

  // ── Reports ───────────────────────────────────────────────────────────────
  { resource: 'reports',     role: 'SA',  perm: 'V', scope: 'campus' },
  { resource: 'reports',     role: 'CA',  perm: 'V', scope: 'campus' },
  { resource: 'reports',     role: 'HOD', perm: 'V', scope: 'dept' },
  { resource: 'reports',     role: 'FAC', perm: 'V', scope: 'class' },
  { resource: 'reports',     role: 'STU', perm: 'V', scope: 'own' },
  { resource: 'reports',     role: 'SEC', perm: 'V', scope: 'assigned', note: 'gate reports only' },
  { resource: 'reports',     role: 'MNT', perm: 'V', scope: 'assigned', note: 'own job reports' },
  { resource: 'reports',     role: 'EC',  perm: 'V', scope: 'assigned', note: 'own events only' },
  { resource: 'reports',     role: 'WRD', perm: 'V', scope: 'campus',   note: 'hostel leave datasheet' },

  // ── Audit log ─────────────────────────────────────────────────────────────
  { resource: 'audit',       role: 'SA',  perm: 'V', scope: 'campus' },
  { resource: 'audit',       role: 'CA',  perm: 'V', scope: 'campus', note: 'operations only' },
  { resource: 'audit',       role: 'HOD', perm: '-', scope: 'own' },
  { resource: 'audit',       role: 'FAC', perm: '-', scope: 'own' },
  { resource: 'audit',       role: 'STU', perm: '-', scope: 'own' },
  { resource: 'audit',       role: 'SEC', perm: '-', scope: 'own' },
  { resource: 'audit',       role: 'MNT', perm: '-', scope: 'own' },
  { resource: 'audit',       role: 'EC',  perm: '-', scope: 'own' },
  { resource: 'audit',       role: 'WRD', perm: '-', scope: 'own' },
];

// ── Helper ─────────────────────────────────────────────────────────────────

export interface SessionUser {
  id:           string;
  roles:        Role[];
  departmentId: string | null;
  classId:      string | null;
}

/**
 * Returns the matching rule for (role, resource).
 * When a user holds multiple roles, returns the most permissive rule.
 */
export function getRule(roles: Role[], resource: string): PermissionRule | null {
  const ORDER: Perm[] = ['M', 'A', 'C', 'X', 'V', '-'];
  let best: PermissionRule | null = null;

  for (const role of roles) {
    const rule = PERMISSION_MATRIX.find(r => r.role === role && r.resource === resource);
    if (!rule) continue;
    if (!best) { best = rule; continue; }
    if (ORDER.indexOf(rule.perm) < ORDER.indexOf(best.perm)) best = rule;
  }
  return best;
}

export function can(roles: Role[], perm: Perm, resource: string): boolean {
  const rule = getRule(roles, resource);
  if (!rule || rule.perm === '-') return false;

  const ORDER: Perm[] = ['M', 'A', 'C', 'X', 'V', '-'];
  return ORDER.indexOf(rule.perm) <= ORDER.indexOf(perm);
}
