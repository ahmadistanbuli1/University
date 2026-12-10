import { z } from 'zod';
import { passwordSchema } from '../../lib/password-policy.js';
import {
  clearancePaymentReferenceSchema,
  transcriptPaymentReferenceSchema,
} from '../../lib/payment-reference.js';

export const createAppealSchema = z.object({
  examResultId: z.string().uuid(),
  reason: z.string().min(5),
});

export const updateAppealSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  adminResponse: z.string().optional(),
});

export const requestTranscriptSchema = z.object({
  confirmPayment: z.literal(true),
  paymentReference: transcriptPaymentReferenceSchema,
});

export const processTranscriptSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('approve') }),
  z.object({
    action: z.literal('reject'),
    rejectionReason: z.string().min(3).max(500),
  }),
]);

export const fulfillTranscriptSchema = z.object({
  language: z.enum(['ar', 'en']),
});

export const deliverClearanceSchema = z.object({
  language: z.enum(['ar', 'en']),
});

export const listStudentsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(500).default(20),
  search: z.string().max(120).optional(),
  departmentId: z.string().uuid().optional(),
  studyYear: z.coerce.number().int().min(1).max(6).optional(),
});

export const listTuitionStudentsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().max(120).optional(),
  collegeId: z.string().uuid().optional(),
});

export const affairsUpdateStudentSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  departmentId: z.string().uuid().optional(),
  academicNumber: z
    .string()
    .min(3)
    .max(32)
    .regex(/^[A-Za-z0-9-]+$/)
    .optional(),
  currentSemester: z.coerce.number().int().min(1).max(10).optional(),
  academicYear: z.string().regex(/^\d{4}-\d{4}$/).optional(),
});

export const affairsCreateStudentSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  password: passwordSchema,
  departmentId: z.string().uuid(),
  academicNumber: z
    .string()
    .min(3)
    .max(32)
    .regex(/^[A-Za-z0-9-]+$/),
  currentSemester: z.coerce.number().int().min(1).max(10),
  academicYear: z.string().regex(/^\d{4}-\d{4}$/),
});

export const annualPromotionQuerySchema = z.object({
  collegeId: z.string().uuid(),
  studyYear: z.coerce.number().int().min(1).max(6),
});

export const annualPromotionApplySchema = z.object({
  collegeId: z.string().uuid(),
  studyYear: z.coerce.number().int().min(1).max(6),
});

export const requestClearanceSchema = z.object({
  confirmPayment: z.literal(true),
  paymentReference: clearancePaymentReferenceSchema,
});

export const processClearanceSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('reject'), rejectionReason: z.string().min(3).max(500) }),
]);
