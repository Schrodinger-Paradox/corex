import { z } from 'zod';
import { ROLES } from '../roles.js';

export const CreateUserSchema = z.object({
  name:         z.string().min(2).max(100),
  email:        z.string().email(),
  loginId:      z.string().min(2).max(50),
  roles:        z.array(z.enum(ROLES)).min(1),
  departmentId: z.string().optional(),
  classId:      z.string().optional(),
  phone:        z.string().optional(),
  isHosteller:  z.boolean().optional().default(false),
});

export const UpdateUserSchema = CreateUserSchema.partial().omit({ email: true });

export const UpdateUserStatusSchema = z.object({
  status: z.enum(['active', 'suspended', 'left', 'alumni']),
  reason: z.string().optional(),
});

export const UpdateUserRolesSchema = z.object({
  roles: z.array(z.enum(ROLES)).min(1),
});

export type CreateUserInput      = z.infer<typeof CreateUserSchema>;
export type UpdateUserInput      = z.infer<typeof UpdateUserSchema>;
export type UpdateUserStatusInput = z.infer<typeof UpdateUserStatusSchema>;
