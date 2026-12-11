import type { Role } from '@corex/shared';

export const ROLE_HOME: Record<Role, string> = {
  SA:  '/admin/dashboard',
  CA:  '/campus/dashboard',
  HOD: '/hod/dashboard',
  FAC: '/faculty/dashboard',
  STU: '/student/dashboard',
  SEC: '/security/dashboard',
  MNT: '/maintenance/dashboard',
  EC:  '/events/coordinator',
  WRD: '/warden/dashboard',
};

export function getRoleHomePath(path: string): string {
  return path || '/';
}

export function getHomeForRoles(roles: Role[]): string {
  // Priority: SA > CA > HOD > FAC > WRD > SEC > MNT > EC > STU
  const priority: Role[] = ['SA', 'CA', 'HOD', 'FAC', 'WRD', 'SEC', 'MNT', 'EC', 'STU'];
  for (const r of priority) {
    if (roles.includes(r)) return ROLE_HOME[r];
  }
  return '/login';
}
