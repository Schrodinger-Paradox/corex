import { describe, it, expect } from 'vitest';
import { PERMISSION_MATRIX, can, getRule } from '../permissions.js';
import { ROLES, type Role } from '../roles.js';

describe('Permission matrix completeness', () => {
  const resources = [...new Set(PERMISSION_MATRIX.map(r => r.resource))];

  it('covers every role for every resource', () => {
    for (const resource of resources) {
      for (const role of ROLES) {
        const rule = PERMISSION_MATRIX.find(r => r.role === role && r.resource === resource);
        expect(rule, `Missing rule for role=${role} resource=${resource}`).toBeDefined();
      }
    }
  });
});

describe('can() helper', () => {
  it('SA can manage users', () => {
    expect(can(['SA'], 'M', 'users')).toBe(true);
  });

  it('STU cannot manage users', () => {
    expect(can(['STU'], 'M', 'users')).toBe(false);
  });

  it('STU can view own gate passes', () => {
    expect(can(['STU'], 'V', 'gatepasses')).toBe(true);
  });

  it('SEC cannot view gate pass reasons (no M/A/C on gatepasses)', () => {
    expect(can(['SEC'], 'M', 'gatepasses')).toBe(false);
    expect(can(['SEC'], 'A', 'gatepasses')).toBe(false);
  });

  it('SEC can act (scan) gate passes', () => {
    expect(can(['SEC'], 'X', 'gatepasses')).toBe(true);
  });

  it('WRD can approve hostel leave', () => {
    expect(can(['WRD'], 'A', 'hostelleave')).toBe(true);
  });

  it('FAC cannot approve hostel leave', () => {
    expect(can(['FAC'], 'A', 'hostelleave')).toBe(false);
  });

  it('HOD can approve certificates for dept', () => {
    expect(can(['HOD'], 'A', 'certificates')).toBe(true);
  });

  it('STU cannot approve certificates', () => {
    expect(can(['STU'], 'A', 'certificates')).toBe(false);
  });

  it('Multi-role: FAC+HOD gets HOD permission level', () => {
    // HOD has 'A' on attendance, FAC has 'C' — combined should give at least 'A'
    expect(can(['FAC', 'HOD'], 'A', 'attendance')).toBe(true);
  });

  it('nobody-role returns false for every resource', () => {
    // an empty roles array cannot access anything
    for (const r of PERMISSION_MATRIX) {
      expect(can([], r.perm as any, r.resource)).toBe(false);
    }
  });
});

describe('Hard limits', () => {
  it('SA cannot view audit write (perm stays V not M)', () => {
    const rule = getRule(['SA'], 'audit');
    expect(rule?.perm).toBe('V');
  });

  it('CA cannot manage users (only view)', () => {
    const rule = getRule(['CA'], 'users');
    expect(rule?.perm).toBe('V');
  });

  it('STU complaints are covered in the matrix', () => {
    const rule = getRule(['STU'], 'complaints');
    expect(rule).toBeDefined();
    // default perm '-' — the SA toggle lives in campusSettings, not the matrix
    expect(rule?.perm).toBe('-');
  });
});
