import { z } from 'zod';

export const createResultSchema = z.object({
  facultyCourseId: z.string().uuid(),
  academicNumber: z
    .string()
    .min(3)
    .max(32)
    .regex(/^[A-Za-z0-9-]+$/),
  practicalScore: z.coerce.number().min(0).max(40),
  theoryScore: z.coerce.number().min(0).max(60),
});

export const analyticsQuerySchema = z.object({
  facultyCourseId: z.string().uuid(),
});

export const studyPlanQuerySchema = z.object({
  studyYear: z.coerce.number().int().min(1).max(6).optional(),
});

export const examOfficerStudentGradesSchema = z.object({
  grades: z
    .array(
      z.object({
        courseId: z.string().uuid(),
        practicalScore: z.coerce.number().min(0).max(40),
        theoryScore: z.coerce.number().min(0).max(60),
      })
    )
    .min(1),
});
