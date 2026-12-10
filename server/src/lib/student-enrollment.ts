import type { Prisma, PrismaClient } from '@prisma/client';
import { parseCourseStudyMeta } from './course-code.js';
import { normalizeOfferingTerm } from './study-term.js';
import { studyYearFromSemester } from '../domains/academic/study-plan.js';

type DbClient = PrismaClient | Prisma.TransactionClient;

const DEFAULT_FACULTY_EMAIL = 'faculty@university.edu';
const DEFAULT_OFFERING_SEMESTER = 'SECOND';

/**
 * If the registration form sent a study year (1..max) instead of a semester index,
 * convert to the first semester of that year. Year 1 stays as semester 1.
 */
export function normalizeRegistrationSemester(
  currentSemester: number,
  maxStudyYears: number
): number {
  if (currentSemester < 1) return 1;
  if (currentSemester > maxStudyYears * 2) return currentSemester;

  const asStudyYear = currentSemester;
  if (asStudyYear > maxStudyYears) return currentSemester;

  const semesterForYear = (asStudyYear - 1) * 2 + 1;
  if (studyYearFromSemester(currentSemester) !== asStudyYear) {
    return semesterForYear;
  }
  return currentSemester;
}

/** Mirror curriculum rows into faculty `courses` for a department. */
export async function ensureDepartmentCoursesFromCurriculum(
  prisma: DbClient,
  departmentId: string
) {
  const curriculum = await prisma.curriculumCourse.findMany({
    where: { departmentId },
    orderBy: [{ studyYear: 'asc' }, { term: 'asc' }, { sortOrder: 'asc' }],
  });

  for (const row of curriculum) {
    await prisma.course.upsert({
      where: { code: row.code },
      create: {
        code: row.code,
        name: row.name,
        departmentId,
      },
      update: {
        name: row.name,
        departmentId,
      },
    });
  }
}

async function resolveDefaultFacultyId(prisma: DbClient): Promise<string | null> {
  const faculty = await prisma.user.findUnique({
    where: { email: DEFAULT_FACULTY_EMAIL },
    select: { id: true },
  });
  return faculty?.id ?? null;
}

/** Ensure a default faculty offering exists for each course in the department. */
export async function ensureFacultyOfferingsForDepartment(
  prisma: DbClient,
  departmentId: string,
  academicYear: string,
  semesterLabel = DEFAULT_OFFERING_SEMESTER
) {
  const facultyId = await resolveDefaultFacultyId(prisma);
  if (!facultyId) return;

  const courses = await prisma.course.findMany({
    where: { departmentId },
    select: { id: true, code: true },
  });

  for (const course of courses) {
    const term = normalizeOfferingTerm(semesterLabel, course.code);
    const takenByOther = await prisma.facultyCourse.findFirst({
      where: {
        courseId: course.id,
        semester: term,
        academicYear,
      },
    });
    if (takenByOther) continue;

    const existing = await prisma.facultyCourse.findFirst({
      where: {
        facultyId,
        courseId: course.id,
        semester: term,
        academicYear,
      },
    });
    if (!existing) {
      await prisma.facultyCourse.create({
        data: {
          facultyId,
          courseId: course.id,
          semester: term,
          academicYear,
        },
      });
    }
  }
}

/**
 * Enroll the student in all courses for their current study year (FIRST + SECOND terms).
 * Course codes must follow the plan pattern `…-Y{n}-S1|S2-…`.
 */
export async function syncStudentDepartmentEnrollments(
  prisma: DbClient,
  input: {
    studentId: string;
    departmentId: string;
    academicYear: string;
    semesterLabel?: string;
  }
) {
  const semesterLabel = input.semesterLabel ?? DEFAULT_OFFERING_SEMESTER;

  await ensureDepartmentCoursesFromCurriculum(prisma, input.departmentId);
  await ensureFacultyOfferingsForDepartment(
    prisma,
    input.departmentId,
    input.academicYear,
    semesterLabel
  );

  const student = await prisma.student.findUniqueOrThrow({
    where: { id: input.studentId },
    select: { currentSemester: true },
  });

  const studyYear = studyYearFromSemester(student.currentSemester);

  const courses = await prisma.course.findMany({
    where: { departmentId: input.departmentId },
    select: { id: true, code: true },
  });

  const courseById = new Map(courses.map((c) => [c.id, c]));
  const eligibleCourseIds = new Set<string>();

  for (const course of courses) {
    const meta = parseCourseStudyMeta(course.code);
    if (!meta) continue;
    // Link every course belonging to the student's current study year.
    if (meta.studyYear !== studyYear) continue;
    eligibleCourseIds.add(course.id);
  }

  const existingEnrollments = await prisma.enrollment.findMany({
    where: { studentId: input.studentId, course: { departmentId: input.departmentId } },
    select: { id: true, courseId: true },
  });

  // Only prune current-year enrollments that are no longer eligible (keep other years).
  for (const row of existingEnrollments) {
    const course = courseById.get(row.courseId);
    const meta = course ? parseCourseStudyMeta(course.code) : null;
    if (meta?.studyYear === studyYear && !eligibleCourseIds.has(row.courseId)) {
      await prisma.enrollment.delete({ where: { id: row.id } });
    }
  }

  for (const courseId of eligibleCourseIds) {
    const course = courseById.get(courseId);
    const term = normalizeOfferingTerm(semesterLabel, course?.code);
    const existing = await prisma.enrollment.findFirst({
      where: { studentId: input.studentId, courseId },
    });
    if (!existing) {
      await prisma.enrollment.create({
        data: {
          studentId: input.studentId,
          courseId,
          semester: term,
          academicYear: input.academicYear,
        },
      });
    } else if (existing.semester !== term || existing.academicYear !== input.academicYear) {
      await prisma.enrollment.update({
        where: { id: existing.id },
        data: { semester: term, academicYear: input.academicYear },
      });
    }
  }
}

export type StudentCoursesByTerm = {
  studyYear: number;
  terms: Array<{
    term: 'FIRST' | 'SECOND';
    courses: Array<{ id: string; name: string; code: string }>;
  }>;
};

/** Group enrollments for the student's current study year (term 1 + term 2 tables). */
export function groupEnrollmentsForCurrentYear(
  enrollments: Array<{
    course: { id: string; name: string; code: string };
  }>,
  currentSemester: number
): StudentCoursesByTerm {
  const studyYear = studyYearFromSemester(currentSemester);
  const terms: StudentCoursesByTerm['terms'] = [
    { term: 'FIRST', courses: [] },
    { term: 'SECOND', courses: [] },
  ];

  for (const row of enrollments) {
    const meta = parseCourseStudyMeta(row.course.code);
    if (!meta || meta.studyYear !== studyYear) continue;
    const block = meta.term === 'FIRST' ? terms[0]! : terms[1]!;
    block.courses.push({
      id: row.course.id,
      name: row.course.name,
      code: row.course.code,
    });
  }

  for (const block of terms) {
    block.courses.sort((a, b) => a.code.localeCompare(b.code));
  }

  return { studyYear, terms };
}
