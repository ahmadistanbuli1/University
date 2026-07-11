import { z } from 'zod';

const passwordField = z
  .string()
  .min(8, { message: 'Min 8 characters' })
  .max(128)
  .regex(/[A-Za-z]/, { message: 'Include at least one letter' })
  .regex(/[0-9]/, { message: 'Include at least one number' });

const optionalPasswordField = z.union([z.literal(''), passwordField]);

export const loginFormSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, { message: 'Required' }),
});

export const changePasswordFormSchema = z
  .object({
    currentPassword: z.string().min(1, { message: 'Required' }),
    newPassword: passwordField,
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
  .refine((d) => d.currentPassword !== d.newPassword, {
    message: 'Must differ from current password',
    path: ['newPassword'],
  });

export const forgotPasswordFormSchema = z.object({
  email: z.string().email(),
  note: z.string().max(1000).optional(),
});

export const completePasswordResetFormSchema = z
  .object({
    email: z.string().email(),
    resetCode: z.string().min(6).max(16),
    newPassword: passwordField,
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const appealFormSchema = z.object({
  examResultId: z.string().min(1, { message: 'Select a result' }).uuid({ message: 'Invalid selection' }),
  reason: z.string().min(5, { message: 'At least 5 characters' }),
});

export const facultyGradeFormSchema = z.object({
  facultyCourseId: z.string().uuid({ message: 'Select a course' }),
  academicNumber: z
    .string()
    .min(3, { message: 'Required' })
    .max(32)
    .regex(/^[A-Za-z0-9-]+$/, { message: 'Invalid academic number' }),
  practicalScore: z.coerce.number().min(0).max(40),
  theoryScore: z.coerce.number().min(0).max(60),
});

export const managerNewsFormSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  imageUrl: z.union([z.literal(''), z.string().url()]),
  collegeId: z.union([z.literal(''), z.string().uuid()]),
});

export const librarianBookFieldsSchema = z.object({
  title: z.string().min(1),
  category: z.enum([
    'MEDICAL',
    'ADMINISTRATIVE',
    'SCIENTIFIC',
    'PROGRAMMING',
    'FRONTEND_WEB',
    'BACKEND_WEB',
    'ARTIFICIAL_INTELLIGENCE',
    'GRADUATION_PROJECT',
  ]),
  publishYear: z.coerce.number().int().min(1900).max(2100),
  author: z.string().optional(),
  publisher: z.string().optional(),
  keywords: z.string().optional(),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;
export type ChangePasswordFormValues = z.infer<typeof changePasswordFormSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordFormSchema>;
export type CompletePasswordResetFormValues = z.infer<typeof completePasswordResetFormSchema>;
export type AppealFormValues = z.infer<typeof appealFormSchema>;
export type FacultyGradeFormValues = z.infer<typeof facultyGradeFormSchema>;
export type ManagerNewsFormValues = z.infer<typeof managerNewsFormSchema>;
export type LibrarianBookFormValues = z.infer<typeof librarianBookFieldsSchema>;

export type LibrarianEditBookFormValues = LibrarianBookFormValues;

const userRoleEnum = z.enum([
  'ADMIN',
  'STUDENT',
  'FACULTY',
  'LIBRARIAN',
  'AFFAIRS',
  'MANAGER',
  'EXAM_OFFICER',
]);

export const adminCreateUserFormSchema = z
  .object({
    name: z.string().min(1),
    email: z.string().email(),
    password: passwordField,
    role: userRoleEnum,
    collegeId: z.union([z.literal(''), z.string().uuid()]),
    departmentId: z.union([z.literal(''), z.string().uuid()]),
    academicNumber: z.string().optional(),
    currentSemester: z.coerce.number().int().min(1).max(10).optional(),
    academicYear: z.string().optional(),
  })
  .superRefine((d, ctx) => {
    if (d.role === 'MANAGER' && !d.collegeId) {
      ctx.addIssue({ code: 'custom', message: 'College required', path: ['collegeId'] });
    }
    if (d.role === 'STUDENT') {
      if (!d.departmentId) ctx.addIssue({ code: 'custom', message: 'Required', path: ['departmentId'] });
      if (!d.academicNumber || d.academicNumber.length < 3) {
        ctx.addIssue({ code: 'custom', message: 'Required', path: ['academicNumber'] });
      }
    }
  });

export const adminEditUserFormSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  role: userRoleEnum,
  collegeId: z.union([z.literal(''), z.string().uuid()]),
  active: z.boolean(),
  password: optionalPasswordField,
  departmentId: z.union([z.literal(''), z.string().uuid()]).optional(),
  academicNumber: z.string().optional(),
  currentSemester: z.coerce.number().int().min(1).max(10).optional(),
  academicYear: z.string().optional(),
});

export type AdminCreateUserFormValues = z.infer<typeof adminCreateUserFormSchema>;
export type AdminEditUserFormValues = z.infer<typeof adminEditUserFormSchema>;
