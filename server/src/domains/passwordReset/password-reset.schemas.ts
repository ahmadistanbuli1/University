import { z } from 'zod';
import { passwordSchema } from '../../lib/password-policy.js';

export const submitPasswordResetRequestSchema = z.object({
  email: z.string().email(),
  note: z.string().max(1000).optional(),
});

export const reviewPasswordResetSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  rejectionReason: z.string().max(1000).optional(),
});

export const completePasswordResetSchema = z
  .object({
    email: z.string().email(),
    resetCode: z.string().min(6).max(16),
    newPassword: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
