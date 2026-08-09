import type { PrismaClient } from '@prisma/client';
import { normalizeOfferingTerm } from './study-term.js';

export const DEFAULT_FACULTY_OFFERING = {
  semester: 'SECOND',
  academicYear: '2025-2026',
} as const;

export const DEFAULT_FACULTY_EMAIL = 'faculty@university.edu';

export type FacultyCourseConflict = {
  courseId: string;
  courseCode: string;
  courseName: string;
  facultyId: string;
  facultyName: string;
  facultyEmail: string;
  semester: string;
  academicYear: string;
};

export function formatFacultyCourseConflictMessage(conflicts: FacultyCourseConflict[]) {
  const lines = conflicts.map(
    (c) =>
      `«${c.courseName}» (${c.courseCode}) — already assigned to ${c.facultyName} (${c.facultyEmail})`
  );
  return `Course teaching conflict: ${lines.join('; ')}`;
}

/** Ensure no other faculty member is assigned to the same course for this term. */
export async function findFacultyCourseConflicts(
  prisma: PrismaClient,
  courseIds: string[],
  excludeFacultyId: string,
  semester = DEFAULT_FACULTY_OFFERING.semester,
  academicYear = DEFAULT_FACULTY_OFFERING.academicYear
): Promise<FacultyCourseConflict[]> {
  const uniqueIds = [...new Set(courseIds)];
  const conflicts: FacultyCourseConflict[] = [];

  for (const courseId of uniqueIds) {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { code: true },
    });
    const term = normalizeOfferingTerm(semester, course?.code);
    const row = await prisma.facultyCourse.findFirst({
      where: {
        courseId,
        facultyId: { not: excludeFacultyId },
        semester: term,
        academicYear,
      },
      include: {
        course: { select: { code: true, name: true } },
        faculty: { select: { id: true, name: true, email: true } },
      },
    });
    if (row) {
      conflicts.push({
        courseId,
        courseCode: row.course.code,
        courseName: row.course.name,
        facultyId: row.faculty.id,
        facultyName: row.faculty.name,
        facultyEmail: row.faculty.email,
        semester: term,
        academicYear,
      });
    }
  }

  return conflicts;
}

/**
 * Prefer demo catch-all faculty, otherwise any other active faculty account.
 * Used to rehome offerings without deleting student grades.
 */
async function resolveRehomeFacultyId(
  prisma: PrismaClient,
  excludeFacultyId: string
): Promise<string | null> {
  const preferred = await prisma.user.findUnique({
    where: { email: DEFAULT_FACULTY_EMAIL },
    select: { id: true, active: true },
  });
  if (preferred && preferred.active && preferred.id !== excludeFacultyId) {
    return preferred.id;
  }

  const other = await prisma.user.findFirst({
    where: {
      role: 'FACULTY',
      active: true,
      id: { not: excludeFacultyId },
    },
    orderBy: { email: 'asc' },
    select: { id: true },
  });
  return other?.id ?? null;
}

/**
 * Replace course teaching assignments for a faculty member without dropping grades.
 *
 * - Unassigned sections that still have exam results / grade submissions are rehomed
 *   (facultyId update) so `exam_results` stay linked.
 * - Empty sections may be deleted.
 * - Newly assigned courses re-use an existing offering for course + year when present
 *   (transfer ownership) so historical grades remain.
 */
export async function assignFacultyCourses(
  prisma: PrismaClient,
  facultyUserId: string,
  courseIds: string[],
  semester = DEFAULT_FACULTY_OFFERING.semester,
  academicYear = DEFAULT_FACULTY_OFFERING.academicYear
) {
  const uniqueIds = [...new Set(courseIds)];
  const desired = new Set(uniqueIds);

  const current = await prisma.facultyCourse.findMany({
    where: { facultyId: facultyUserId },
    include: {
      _count: { select: { examResults: true } },
      gradeSubmission: { select: { id: true } },
      course: { select: { code: true } },
    },
  });

  const rehomeId = await resolveRehomeFacultyId(prisma, facultyUserId);

  for (const fc of current) {
    if (desired.has(fc.courseId)) continue;

    const hasStudentOrWorkflowData = fc._count.examResults > 0 || fc.gradeSubmission != null;

    if (hasStudentOrWorkflowData) {
      if (rehomeId) {
        await prisma.facultyCourse.update({
          where: { id: fc.id },
          data: { facultyId: rehomeId },
        });
      }
      // No alternate faculty: keep assignment so grades remain intact.
      continue;
    }

    await prisma.facultyCourse.delete({ where: { id: fc.id } });
  }

  for (const courseId of uniqueIds) {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: { code: true },
    });
    if (!course) continue;

    const term = normalizeOfferingTerm(semester, course.code);

    const mine = await prisma.facultyCourse.findFirst({
      where: {
        facultyId: facultyUserId,
        courseId,
        academicYear,
      },
    });
    if (mine) {
      if (mine.semester !== term) {
        await prisma.facultyCourse.update({
          where: { id: mine.id },
          data: { semester: term },
        });
      }
      continue;
    }

    // Prefer matching term+year offering so we transfer the same row that holds grades.
    const sameTerm = await prisma.facultyCourse.findFirst({
      where: { courseId, academicYear, semester: term },
    });
    if (sameTerm) {
      await prisma.facultyCourse.update({
        where: { id: sameTerm.id },
        data: { facultyId: facultyUserId },
      });
      continue;
    }

    const anyYear = await prisma.facultyCourse.findFirst({
      where: { courseId, academicYear },
    });
    if (anyYear) {
      await prisma.facultyCourse.update({
        where: { id: anyYear.id },
        data: { facultyId: facultyUserId, semester: term },
      });
      continue;
    }

    await prisma.facultyCourse.create({
      data: {
        facultyId: facultyUserId,
        courseId,
        semester: term,
        academicYear,
      },
    });
  }
}
