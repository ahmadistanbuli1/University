import { z } from 'zod';

export const transcriptPaymentReferenceSchema = z
  .string()
  .regex(/^TR-[A-Z0-9]{6,48}$/, 'Invalid transcript payment reference');

export const clearancePaymentReferenceSchema = z
  .string()
  .regex(/^CL-[A-Z0-9]{6,48}$/, 'Invalid clearance payment reference');

export const tuitionPaymentReferenceSchema = z
  .string()
  .regex(/^SPU-PAY-[A-Z0-9]{6,48}$/, 'Invalid tuition payment reference');
