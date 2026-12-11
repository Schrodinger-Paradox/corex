import { z } from 'zod';

export const LoginSchema = z.object({
  loginId:  z.string().min(1, 'Login ID is required'),  // email, register no or staff ID
  password: z.string().min(1, 'Password is required'),
  totpCode: z.string().length(6).optional(),
});

export const FirstLoginSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z
    .string()
    .min(10, 'Password must be at least 10 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[a-z]/, 'Must contain a lowercase letter')
    .regex(/[0-9]/, 'Must contain a number'),
  confirmPassword: z.string().min(1),
}).refine(d => d.newPassword === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const ForgotPasswordSchema = z.object({
  loginId: z.string().min(1),
});

export const ResetPasswordSchema = z.object({
  token:           z.string().min(1),
  newPassword: z
    .string()
    .min(10, 'Password must be at least 10 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[a-z]/, 'Must contain a lowercase letter')
    .regex(/[0-9]/, 'Must contain a number'),
  confirmPassword: z.string().min(1),
}).refine(d => d.newPassword === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const TotpSetupVerifySchema = z.object({
  code: z.string().length(6),
});

export type LoginInput          = z.infer<typeof LoginSchema>;
export type FirstLoginInput     = z.infer<typeof FirstLoginSchema>;
export type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>;
export type ResetPasswordInput  = z.infer<typeof ResetPasswordSchema>;
