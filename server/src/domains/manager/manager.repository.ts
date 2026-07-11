import type { ManagerRequestStatus, PrismaClient } from '@prisma/client';
import { studyYearFromSemester } from '../academic/study-plan.js';

export class ManagerRepository {
  constructor(private readonly db: PrismaClient) {}

  createRequest(managerId: string, subject: string, body: string) {
    return this.db.managerRequest.create({
      data: { managerId, subject, body },
      include: {
        manager: { select: { id: true, name: true, email: true, college: { select: { name: true } } } },
      },
    });
  }

  listByManager(managerId: string) {
    return this.db.managerRequest.findMany({
      where: { managerId },
      orderBy: { createdAt: 'desc' },
      include: {
        resolvedBy: { select: { name: true } },
      },
    });
  }

  countPendingByManager(managerId: string) {
    return this.db.managerRequest.count({
      where: { managerId, status: 'PENDING' },
    });
  }

  listPendingAndRecent() {
    return this.db.managerRequest.findMany({
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
      include: {
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
            college: { select: { id: true, name: true } },
          },
        },
        resolvedBy: { select: { name: true } },
      },
    });
  }

  findById(id: string) {
    return this.db.managerRequest.findUnique({
      where: { id },
      include: {
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
            college: { select: { name: true } },
          },
        },
      },
    });
  }

  resolve(
    id: string,
    data: {
      status: ManagerRequestStatus;
      adminResponse: string;
      resolvedById: string;
    }
  ) {
    return this.db.managerRequest.update({
      where: { id },
      data: {
        status: data.status,
        adminResponse: data.adminResponse,
        resolvedById: data.resolvedById,
        resolvedAt: new Date(),
      },
      include: {
        manager: { select: { id: true, name: true, email: true } },
        resolvedBy: { select: { name: true } },
      },
    });
  }

  private dayRangeKeys(start: Date, end: Date) {
    const dayKeys: string[] = [];
    const cursor = new Date(start);
    cursor.setUTCHours(0, 0, 0, 0);
    const endUtc = new Date(end);
    endUtc.setUTCHours(23, 59, 59, 999);
    while (cursor <= endUtc) {
      dayKeys.push(cursor.toISOString().slice(0, 10));
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    return dayKeys;
  }

  async getDashboardStats(collegeId: string) {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const regEnd = new Date();
    regEnd.setUTCHours(23, 59, 59, 999);
    const regStart = new Date(regEnd);
    regStart.setUTCDate(regStart.getUTCDate() - 29);
    regStart.setUTCHours(0, 0, 0, 0);

    const collegeWhere = { department: { collegeId } };
    const activeStudentWhere = { user: { active: true }, ...collegeWhere };
    const studentProfileWhere = { studentProfile: collegeWhere };

    const [college, totalStudents, recentlyRegistered, students, registrations] = await Promise.all([
      this.db.college.findUnique({
        where: { id: collegeId },
        select: { id: true, name: true },
      }),
      this.db.student.count({ where: activeStudentWhere }),
      this.db.user.count({
        where: {
          role: 'STUDENT',
          active: true,
          createdAt: { gte: thirtyDaysAgo },
          ...studentProfileWhere,
        },
      }),
      this.db.student.findMany({
        where: activeStudentWhere,
        select: { currentSemester: true },
      }),
      this.db.user.findMany({
        where: {
          role: 'STUDENT',
          createdAt: { gte: regStart, lte: regEnd },
          ...studentProfileWhere,
        },
        select: { createdAt: true },
      }),
    ]);

    const yearCounts = new Map<number, number>();
    for (const row of students) {
      const studyYear = studyYearFromSemester(row.currentSemester);
      yearCounts.set(studyYear, (yearCounts.get(studyYear) ?? 0) + 1);
    }
    const studentsByStudyYear = [...yearCounts.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([studyYear, count]) => ({ studyYear, count }));

    const dayKeys = this.dayRangeKeys(regStart, regEnd);
    const regCounts = new Map(dayKeys.map((d) => [d, 0]));
    for (const user of registrations) {
      const key = user.createdAt.toISOString().slice(0, 10);
      regCounts.set(key, (regCounts.get(key) ?? 0) + 1);
    }
    const studentRegistrationsByDay = dayKeys.map((date) => ({
      date,
      count: regCounts.get(date) ?? 0,
    }));

    return {
      college,
      totalStudents,
      recentlyRegistered,
      studentsByStudyYear,
      studentRegistrationsByDay,
    };
  }
}
