/** COREX — shared constants */

export const TIMEZONE = 'Asia/Kolkata';
export const DATE_FORMAT = 'dd-MM-yyyy';
export const DATETIME_FORMAT = 'dd-MM-yyyy HH:mm';

export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60; // 15 minutes

export const ATTENDANCE_BANDS = {
  ELIGIBLE:  75,   // >= 75%
  SHORTAGE:  65,   // 65% – 74.99%
  // below 65% = CRITICAL
} as const;

export const GATE_QR_TTL_SECONDS = 60; // rotating every 60s

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE     = 100;

export const UPLOAD_MAX_FILES     = 5;
export const UPLOAD_MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const LOCATION_DATA_TTL_DAYS = 30;

export const COMPLAINT_RESOLUTION_HOURS = {
  CRITICAL: 4,
  HIGH:     24,
  MEDIUM:   72,
  LOW:      168,
} as const;

export const SHIFT_TYPES = ['SHIFT1', 'SHIFT2', 'NINE_TO_FOUR'] as const;
export type ShiftType = (typeof SHIFT_TYPES)[number];

export const SHIFT_DEFAULTS: Record<ShiftType, { start: string; end: string; label: string }> = {
  SHIFT1:       { start: '08:00', end: '12:00', label: 'Shift 1' },
  SHIFT2:       { start: '12:00', end: '16:30', label: 'Shift 2' },
  NINE_TO_FOUR: { start: '09:00', end: '16:00', label: '9 to 4' },
};

export const STUDENT_TYPES = ['day_scholar', 'hosteller'] as const;
export type StudentType = (typeof STUDENT_TYPES)[number];

export const PASS_TYPES = ['early_exit', 'short_outing', 'full_day', 'emergency'] as const;
export type PassType = (typeof PASS_TYPES)[number];

export const HOSTEL_LEAVE_TYPES = ['holiday', 'emergency', 'personal', 'medical', 'other'] as const;
export type HostelLeaveType = (typeof HOSTEL_LEAVE_TYPES)[number];
