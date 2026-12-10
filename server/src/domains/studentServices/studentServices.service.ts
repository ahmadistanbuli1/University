import path from 'node:path';
import fs from 'node:fs';
import type { UserRole } from '@prisma/client';
import { AppError } from '../../utils/AppError.js';
import { buildTranscriptPdfData } from '../../lib/transcript-data.js';
import { getServiceFees } from '../../lib/financial-settings.js';
import { generateTranscriptPdf } from '../../lib/transcript-pdf.js';
import { generateClearancePdf } from '../../lib/clearance-pdf.js';
import { generateStudentProfilePdf } from '../../lib/student-profile-pdf.js';
import { resolveStoredUploadAbsolutePath } from '../../lib/upload-paths.js';
import { prisma } from '../../lib/prisma.js';
import { maxStudyYearsForDepartment } from '../../lib/dept-study-years.js';
import {
  normalizeRegistrationSemester,
  syncStudentDepartmentEnrollments,
} from '../../lib/student-enrollment.js';
import { ensureStudentTuitionInstallments } from '../../lib/tuition-bootstrap.js';
import { hashPassword } from '../../utils/password.js';
import {
  annualPromotionDecision,
  averageCourseTotals,
  classifyYearCourseOutcome,
  courseTotalScore,
  examScoresByCourseCode,
  firstSemesterOfStudyYear,
  studyYearFromSemester,
  summarizeYearCourseOutcomes,
  ANNUAL_FAIL_STAY_MIN,
} from '../academic/study-plan.js';
import type { StudentServicesRepository } from './studentServices.repository.js';
import type { AuditService } from '../audit/audit.service.js';
import type { NotificationDispatchService } from '../notifications/notification.service.js';

function toScore(value: unknown): number | null {
  if (value == null) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export class StudentServicesService {
  constructor(
    private readonly repo: StudentServicesRepository,
    private readonly audit: AuditService | null,
    private readonly uploadDir: string,
    private readonly notify: NotificationDispatchService | null
  ) {}

  async submitAppeal(userId: string, role: UserRole, input: { examResultId: string; reason: string }) {
    if (role !== 'STUDENT' && role !== 'FACULTY') {
      throw new AppError(403, 'Forbidden');
    }
    const student = await this.repo.findStudentByUserIdWithUser(userId);
    if (!student) {
      throw new AppError(403, 'Student profile required');
    }
    const exam = await this.repo.findExamResult(input.examResultId);
    if (!exam || exam.studentId !== student.id) {
      throw new AppError(403, 'Invalid exam result');
    }
    const appeal = await this.repo.createAppeal({
      studentId: student.id,
      examResultId: input.examResultId,
      reason: input.reason,
    });
    await this.audit?.log({
      userId,
      action: 'CREATE_APPEAL',
      entity: 'grade_appeals',
      entityId: appeal.id,
    });
    await this.notify?.notifyAppealSubmitted(student.user.name);
    return appeal;
  }

  async listAppeals(_adminId: string) {
    return this.repo.listAppeals('PENDING');
  }

  async listMyAppeals(userId: string, role: UserRole) {
    if (role !== 'STUDENT' && role !== 'FACULTY') {
      throw new AppError(403, 'Forbidden');
    }
    const student = await this.repo.findStudentByUserId(userId);
    if (!student) return [];
    return this.repo.listAppealsForStudent(student.id);
  }

  async updateAppealStatus(
    adminId: string,
    appealId: string,
    input: { status: 'APPROVED' | 'REJECTED'; adminResponse?: string }
  ) {
    const appeal = await this.repo.findAppeal(appealId);
    if (!appeal) {
      throw new AppError(404, 'Appeal not found');
    }
    if (appeal.status !== 'PENDING') {
      throw new AppError(400, 'Appeal already processed');
    }
    const updated = await this.repo.updateAppeal(appealId, {
      status: input.status,
      adminResponse: input.adminResponse ?? null,
    });
    await this.audit?.log({
      userId: adminId,
      action: 'UPDATE_APPEAL',
      entity: 'grade_appeals',
      entityId: appealId,
      details: { status: input.status },
    });
    await this.notify?.notifyAppealResolved(appeal.student.userId, input.status);
    return updated;
  }

  async requestTranscript(
    userId: string,
    role: UserRole,
    input: { confirmPayment: true; paymentReference: string }
  ) {
    if (role !== 'STUDENT' && role !== 'FACULTY') {
      throw new AppError(403, 'Forbidden');
    }
    if (!input.confirmPayment) {
      throw new AppError(400, 'Payment confirmation required');
    }
    const student = await this.repo.findStudentByUserIdWithUser(userId);
    if (!student) {
      throw new AppError(403, 'Student profile required');
    }
    const active = await this.repo.findActiveTranscriptForStudent(student.id);
    if (active) {
      throw new AppError(409, 'You already have an active transcript request');
    }
    const paymentReference = input.paymentReference;
    const paidAt = new Date();
    const { transcriptFee } = await getServiceFees(prisma);
    const req = await this.repo.createTranscriptRequest({
      studentId: student.id,
      feeAmount: transcriptFee,
      feePaid: true,
      paymentReference,
      paidAt,
    });
    await this.audit?.log({
      userId,
      action: 'REQUEST_TRANSCRIPT',
      entity: 'transcript_requests',
      entityId: req.id,
      details: { feeAmount: transcriptFee, paymentReference },
    });
    await this.notify?.notifyTranscriptRequested(student.user.name);
    return req;
  }

  async processTranscript(
    processorUserId: string,
    role: UserRole,
    id: string,
    input: { action: 'approve' | 'reject'; rejectionReason?: string }
  ) {
    if (role !== 'AFFAIRS' && role !== 'ADMIN') {
      throw new AppError(403, 'Forbidden');
    }

    const tr = await this.repo.findTranscriptWithStudent(id);
    if (!tr) {
      throw new AppError(404, 'Transcript request not found');
    }
    if (tr.status !== 'PENDING') {
      throw new AppError(400, 'Request already processed');
    }
    if (!tr.feePaid) {
      throw new AppError(400, 'Transcript fee not paid');
    }

    if (input.action === 'reject') {
      const reason = input.rejectionReason?.trim();
      if (!reason || reason.length < 3) {
        throw new AppError(400, 'Rejection reason is required');
      }
      const updated = await this.repo.updateTranscript(id, {
        status: 'REJECTED',
        rejectionReason: reason,
        affairsReviewedAt: new Date(),
        processedAt: new Date(),
        filePath: null,
        feeRefunded: true,
      });
      await this.audit?.log({
        userId: processorUserId,
        action: 'REJECT_TRANSCRIPT',
        entity: 'transcript_requests',
        entityId: id,
      });
      await this.notify?.notifyTranscriptRejected(
        tr.student.userId,
        reason,
        tr.feeAmount
      );
      return updated;
    }

    if (tr.student.curriculumGrades.length === 0) {
      throw new AppError(
        400,
        'No graded courses on record. Student must have curriculum grades before approval.'
      );
    }

    const updated = await this.repo.updateTranscript(id, {
      status: 'AFFAIRS_APPROVED',
      rejectionReason: null,
      affairsReviewedAt: new Date(),
    });

    await this.audit?.log({
      userId: processorUserId,
      action: 'APPROVE_TRANSCRIPT_AFFAIRS',
      entity: 'transcript_requests',
      entityId: id,
    });
    await this.notify?.notifyTranscriptAffairsApproved(tr.student.userId);
    await this.notify?.notifyExamOfficerTranscriptQueued(
      tr.student.user.name,
      tr.student.user.email
    );

    return updated;
  }

  async fulfillTranscript(
    processorUserId: string,
    role: UserRole,
    id: string,
    language: 'ar' | 'en'
  ) {
    if (role !== 'EXAM_OFFICER' && role !== 'ADMIN') {
      throw new AppError(403, 'Forbidden');
    }

    const tr = await this.repo.findTranscriptWithStudent(id);
    if (!tr) {
      throw new AppError(404, 'Transcript request not found');
    }
    if (tr.status !== 'AFFAIRS_APPROVED') {
      throw new AppError(400, 'Request is not ready for transcript generation');
    }

    if (tr.student.curriculumGrades.length === 0) {
      throw new AppError(400, 'No graded courses on record for this student');
    }

    const pdfData = buildTranscriptPdfData(
      {
        academicNumber: tr.student.academicNumber,
        academicYear: tr.student.academicYear,
        currentSemester: tr.student.currentSemester,
        user: { name: tr.student.user.name },
        department: {
          name: tr.student.department.name,
          college: { name: tr.student.department.college.name },
        },
        curriculumGrades: tr.student.curriculumGrades.map((g) => ({
          practicalScore: g.practicalScore!,
          theoryScore: g.theoryScore!,
          curriculumCourse: g.curriculumCourse,
        })),
      },
      language
    );
    const fileName = `transcript-${id}.pdf`;
    const transcriptsDir = path.join(this.uploadDir, 'private', 'transcripts');
    if (!fs.existsSync(transcriptsDir)) {
      fs.mkdirSync(transcriptsDir, { recursive: true });
    }
    const absolutePath = path.join(transcriptsDir, fileName);
    await generateTranscriptPdf(pdfData, absolutePath, language);

    const filePath = `/uploads/private/transcripts/${fileName}`;
    const updated = await this.repo.updateTranscript(id, {
      status: 'DELIVERED',
      filePath,
      processedAt: new Date(),
    });

    await this.audit?.log({
      userId: processorUserId,
      action: 'DELIVER_TRANSCRIPT',
      entity: 'transcript_requests',
      entityId: id,
      details: {
        filePath,
        language,
        studentName: tr.student.user.name,
        studentEmail: tr.student.user.email,
      },
    });
    await this.notify?.notifyTranscriptReady(tr.student.userId);

    return updated;
  }

  async getTranscriptFile(
    userId: string,
    role: UserRole,
    requestId: string
  ): Promise<{ absolutePath: string; fileName: string }> {
    const tr = await this.repo.findTranscriptForDownload(requestId);
    if (!tr) {
      throw new AppError(404, 'Transcript request not found');
    }
    if (tr.status !== 'DELIVERED' || !tr.filePath) {
      throw new AppError(400, 'Transcript file is not available');
    }

    const isOwner = tr.student.userId === userId;
    const isStaff =
      role === 'AFFAIRS' || role === 'ADMIN' || role === 'EXAM_OFFICER';
    if (!isOwner && !isStaff) {
      throw new AppError(403, 'Forbidden');
    }

    const absolutePath = resolveStoredUploadAbsolutePath(this.uploadDir, tr.filePath);
    if (!fs.existsSync(absolutePath)) {
      throw new AppError(404, 'Transcript file missing on server');
    }

    return { absolutePath, fileName: path.basename(absolutePath) };
  }

  async listMyTranscripts(userId: string, role: UserRole) {
    if (role !== 'STUDENT' && role !== 'FACULTY') {
      throw new AppError(403, 'Forbidden');
    }
    const student = await this.repo.findStudentByUserId(userId);
    if (!student) {
      return [];
    }
    return this.repo.listTranscriptsForStudent(student.id);
  }

  async listAllTranscripts(role: UserRole) {
    if (role !== 'AFFAIRS' && role !== 'ADMIN') {
      throw new AppError(403, 'Forbidden');
    }
    return this.repo.listAllTranscripts();
  }

  async listExamOfficerTranscripts(role: UserRole) {
    if (role !== 'EXAM_OFFICER' && role !== 'ADMIN') {
      throw new AppError(403, 'Forbidden');
    }
    return this.repo.listTranscriptsByStatus('AFFAIRS_APPROVED');
  }

  async listExamOfficerTranscriptHistory(
    userId: string,
    role: UserRole,
    page: number,
    pageSize: number
  ) {
    if (role !== 'EXAM_OFFICER' && role !== 'ADMIN') {
      throw new AppError(403, 'Forbidden');
    }
    if (!this.audit) {
      return { items: [], total: 0, page, pageSize };
    }
    const { items, total } = await this.audit.listMyActivityByActions(userId, {
      page,
      pageSize,
      actions: ['DELIVER_TRANSCRIPT'],
      entity: 'transcript_requests',
    });
    const transcripts = await this.repo.findTranscriptsByIds(items.map((i) => i.entityId));
    const byId = new Map(transcripts.map((t) => [t.id, t]));
    return {
      items: items.map((log) => {
        const tr = byId.get(log.entityId);
        const details = log.details as { studentName?: string } | null;
        return {
          id: log.id,
          action: log.action,
          createdAt: log.createdAt.toISOString(),
          entityId: log.entityId,
          studentName: tr?.student?.user?.name ?? details?.studentName ?? '—',
          studentEmail: tr?.student?.user?.email ?? '—',
          status: tr?.status ?? 'DELIVERED',
        };
      }),
      total,
      page,
      pageSize,
    };
  }

  async listStudents(
    role: UserRole,
    collegeId: string | null,
    params: {
      page: number;
      pageSize: number;
      search?: string;
      departmentId?: string;
      studyYear?: number;
    }
  ) {
    if (role === 'MANAGER') {
      if (!collegeId) {
        throw new AppError(403, 'College not assigned');
      }
      if (params.departmentId) {
        const inCollege = await this.repo.findDepartmentInCollege(
          params.departmentId,
          collegeId
        );
        if (!inCollege) {
          throw new AppError(403, 'Department not in your college');
        }
      }
      const [items, total] = await this.repo.listStudents({ ...params, collegeId });
      return { items, total, page: params.page, pageSize: params.pageSize };
    }
    if (role !== 'AFFAIRS' && role !== 'ADMIN' && role !== 'EXAM_OFFICER') {
      throw new AppError(403, 'Forbidden');
    }
    const [items, total] = await this.repo.listStudents(params);
    return { items, total, page: params.page, pageSize: params.pageSize };
  }

  async listTuitionStudents(
    role: UserRole,
    params: {
      page: number;
      pageSize: number;
      search?: string;
      collegeId?: string;
    }
  ) {
    if (role !== 'AFFAIRS' && role !== 'ADMIN') {
      throw new AppError(403, 'Forbidden');
    }
    const [rows, total] = await this.repo.listStudentsWithTuition(params);

    const items = rows.map((row) => {
      const yearInstallments = row.tuitionInstallments.filter(
        (i) => i.academicYear === row.academicYear
      );
      const mapSem = (key: string) => {
        const inst = yearInstallments.find((i) => i.semesterKey === key);
        if (!inst) {
          return { status: 'MISSING' as const, amountDue: 0, amountPaid: 0, remaining: 0 };
        }
        const amountDue = Number(inst.amountDue);
        const amountPaid = Number(inst.amountPaid);
        return {
          status: inst.status as 'PENDING' | 'PARTIAL' | 'PAID',
          amountDue,
          amountPaid,
          remaining: Math.max(0, amountDue - amountPaid),
        };
      };
      const semester1 = mapSem('semester-1');
      const semester2 = mapSem('semester-2');
      const bothPaid = semester1.status === 'PAID' && semester2.status === 'PAID';
      const anyPaid =
        semester1.status === 'PAID' ||
        semester1.status === 'PARTIAL' ||
        semester2.status === 'PAID' ||
        semester2.status === 'PARTIAL';
      return {
        id: row.id,
        academicNumber: row.academicNumber,
        academicYear: row.academicYear,
        currentSemester: row.currentSemester,
        user: row.user,
        department: {
          id: row.department.id,
          name: row.department.name,
          college: row.department.college,
        },
        tuition: {
          semester1,
          semester2,
          overallStatus: bothPaid ? ('PAID' as const) : anyPaid ? ('PARTIAL' as const) : ('PENDING' as const),
        },
      };
    });

    return { items, total, page: params.page, pageSize: params.pageSize };
  }

  async updateStudentProfile(
    actorUserId: string,
    role: UserRole,
    collegeId: string | null,
    studentId: string,
    updates: {
      name?: string;
      departmentId?: string;
      academicNumber?: string;
      currentSemester?: number;
      academicYear?: string;
    }
  ) {
    if (role !== 'AFFAIRS' && role !== 'ADMIN' && role !== 'MANAGER') {
      throw new AppError(403, 'Forbidden');
    }
    const student = await this.repo.findStudentById(studentId);
    if (!student) {
      throw new AppError(404, 'Student not found');
    }
    if (role === 'MANAGER') {
      if (!collegeId || student.department.collegeId !== collegeId) {
        throw new AppError(403, 'Student not in your college');
      }
    }
    if (updates.academicNumber && updates.academicNumber !== student.academicNumber) {
      const dup = await this.repo.findStudentByAcademicNumber(updates.academicNumber);
      if (dup && dup.id !== studentId) {
        throw new AppError(409, 'Academic number already in use');
      }
    }
    if (updates.departmentId) {
      const dept = await this.repo.findDepartment(updates.departmentId);
      if (!dept) {
        throw new AppError(400, 'Invalid department');
      }
      if (role === 'MANAGER' && collegeId && dept.collegeId !== collegeId) {
        throw new AppError(403, 'Cannot move student outside your college');
      }
    }
    const { name, ...rest } = updates;
    const updated = await this.repo.updateStudent(studentId, {
      ...rest,
      userName: name,
    });

    const departmentChanged =
      Boolean(updates.departmentId) && updates.departmentId !== student.departmentId;
    const semesterChanged =
      updates.currentSemester != null && updates.currentSemester !== student.currentSemester;
    const academicYearChanged =
      Boolean(updates.academicYear) && updates.academicYear !== student.academicYear;

    if (departmentChanged || semesterChanged || academicYearChanged) {
      await syncStudentDepartmentEnrollments(prisma, {
        studentId,
        departmentId: updates.departmentId ?? student.departmentId,
        academicYear: updates.academicYear ?? student.academicYear,
      });
    }

    if (role === 'AFFAIRS' || role === 'ADMIN' || role === 'MANAGER') {
      await this.audit?.log({
        userId: actorUserId,
        action: 'UPDATE_STUDENT_RECORD',
        entity: 'students',
        entityId: studentId,
        details: {
          studentName: updated.user?.name ?? name,
          academicNumber: updated.academicNumber,
          fields: Object.keys(updates),
        },
      });
    }

    return updated;
  }

  async getAffairsDashboard(role: UserRole) {
    if (role !== 'AFFAIRS' && role !== 'ADMIN') {
      throw new AppError(403, 'Forbidden');
    }
    return this.repo.getAffairsDashboardStats();
  }

  private assertAffairsOrAdmin(role: UserRole) {
    if (role !== 'AFFAIRS' && role !== 'ADMIN') {
      throw new AppError(403, 'Forbidden');
    }
  }

  private async buildAnnualPromotionPreview(collegeId: string, studyYear: number) {
    const students = await this.repo.listStudentsForAnnualPromotion(collegeId, studyYear);
    const studentIds = students.map((s) => s.id);
    const departmentIds = [...new Set(students.map((s) => s.departmentId))];

    const [curriculum, examRows, curriculumGrades] = await Promise.all([
      this.repo.listCurriculumCoursesForDepartments(departmentIds, studyYear),
      this.repo.listExamResultsForStudents(studentIds),
      this.repo.listCurriculumGradesForStudentsYear(studentIds, studyYear),
    ]);

    const coursesByDepartment = new Map<string, typeof curriculum>();
    for (const course of curriculum) {
      const list = coursesByDepartment.get(course.departmentId) ?? [];
      list.push(course);
      coursesByDepartment.set(course.departmentId, list);
    }

    const examByStudent = new Map<string, ReturnType<typeof examScoresByCourseCode>>();
    const examRowsByStudent = new Map<
      string,
      Array<{ courseCode: string; practicalScore: number | null; theoryScore: number | null }>
    >();
    for (const row of examRows) {
      const list = examRowsByStudent.get(row.studentId) ?? [];
      list.push({
        courseCode: row.facultyCourse.course.code,
        practicalScore: toScore(row.practicalScore),
        theoryScore: toScore(row.theoryScore),
      });
      examRowsByStudent.set(row.studentId, list);
    }
    for (const [studentId, rows] of examRowsByStudent) {
      examByStudent.set(studentId, examScoresByCourseCode(rows));
    }

    const gradeByStudentCourse = new Map<
      string,
      { practicalScore: number | null; theoryScore: number | null }
    >();
    for (const grade of curriculumGrades) {
      gradeByStudentCourse.set(`${grade.studentId}:${grade.curriculumCourse.code}`, {
        practicalScore: toScore(grade.practicalScore),
        theoryScore: toScore(grade.theoryScore),
      });
    }

    const items = students.map((student) => {
      const yearCourses = coursesByDepartment.get(student.departmentId) ?? [];
      const examMap = examByStudent.get(student.id);
      const outcomes = yearCourses.map((course) => {
        const fromGrade = gradeByStudentCourse.get(`${student.id}:${course.code}`);
        const fromExam = examMap?.get(course.code);
        const practical = fromGrade?.practicalScore ?? fromExam?.practical ?? null;
        const theory = fromGrade?.theoryScore ?? fromExam?.theory ?? null;
        return {
          outcome: classifyYearCourseOutcome(practical, theory),
          total:
            practical != null && theory != null ? courseTotalScore(practical, theory) : null,
        };
      });
      const counts = summarizeYearCourseOutcomes(outcomes.map((r) => r.outcome));
      const completedTotals = outcomes
        .map((r) => r.total)
        .filter((n): n is number => n != null);
      const decision = annualPromotionDecision({
        failedCount: counts.failedCount,
        incompleteCount: counts.incompleteCount,
        studyYear,
        maxStudyYears: maxStudyYearsForDepartment(student.department.code),
        yearCourseCount: yearCourses.length,
      });

      return {
        id: student.id,
        academicNumber: student.academicNumber,
        academicYear: student.academicYear,
        currentSemester: student.currentSemester,
        user: student.user,
        department: {
          id: student.department.id,
          name: student.department.name,
          code: student.department.code,
          college: student.department.college,
        },
        yearCourseCount: yearCourses.length,
        passedCount: counts.passedCount,
        failedCount: counts.failedCount,
        incompleteCount: counts.incompleteCount,
        gpa: averageCourseTotals(completedTotals),
        decision,
        willPromote: decision === 'PROMOTE',
      };
    });

    let blockedReason: 'NO_STUDENTS' | 'MISSING_CURRICULUM' | 'INCOMPLETE_GRADES' | null = null;
    if (items.length === 0) blockedReason = 'NO_STUDENTS';
    else if (items.some((row) => row.yearCourseCount === 0)) blockedReason = 'MISSING_CURRICULUM';
    else if (items.some((row) => row.incompleteCount > 0)) blockedReason = 'INCOMPLETE_GRADES';

    return {
      collegeId,
      studyYear,
      canApply: blockedReason === null,
      blockedReason,
      failStayMin: ANNUAL_FAIL_STAY_MIN,
      items,
    };
  }

  async previewAnnualPromotion(
    role: UserRole,
    input: { collegeId: string; studyYear: number }
  ) {
    this.assertAffairsOrAdmin(role);
    return this.buildAnnualPromotionPreview(input.collegeId, input.studyYear);
  }

  async applyAnnualPromotion(
    actorUserId: string,
    role: UserRole,
    input: { collegeId: string; studyYear: number }
  ) {
    this.assertAffairsOrAdmin(role);
    const preview = await this.buildAnnualPromotionPreview(input.collegeId, input.studyYear);
    if (!preview.canApply) {
      if (preview.blockedReason === 'INCOMPLETE_GRADES') {
        throw new AppError(400, 'Cannot apply until every year course is complete for all students');
      }
      if (preview.blockedReason === 'MISSING_CURRICULUM') {
        throw new AppError(400, 'Study plan courses are missing for this year');
      }
      throw new AppError(400, 'No students in this college year');
    }

    const toPromote = preview.items.filter((row) => row.willPromote);
    const nextSemester = firstSemesterOfStudyYear(input.studyYear + 1);

    await prisma.$transaction(
      async (tx) => {
        for (const row of toPromote) {
          await tx.student.update({
            where: { id: row.id },
            data: { currentSemester: nextSemester },
          });
          await syncStudentDepartmentEnrollments(tx, {
            studentId: row.id,
            departmentId: row.department.id,
            academicYear: row.academicYear,
          });
        }
      },
      { timeout: 60_000, maxWait: 15_000 }
    );

    await this.audit?.log({
      userId: actorUserId,
      action: 'ANNUAL_PROMOTION_APPLIED',
      entity: 'colleges',
      entityId: input.collegeId,
      details: {
        studyYear: input.studyYear,
        promotedCount: toPromote.length,
        stayedCount: preview.items.length - toPromote.length,
        promotedStudentIds: toPromote.map((row) => row.id),
      },
    });

    return {
      studyYear: input.studyYear,
      promotedCount: toPromote.length,
      stayedCount: preview.items.length - toPromote.length,
      nextStudyYear: input.studyYear + 1,
    };
  }

  async createStudent(
    actorUserId: string,
    role: UserRole,
    input: {
      name: string;
      email: string;
      password: string;
      departmentId: string;
      academicNumber: string;
      currentSemester: number;
      academicYear: string;
    }
  ) {
    if (role !== 'AFFAIRS' && role !== 'ADMIN') {
      throw new AppError(403, 'Forbidden');
    }

    const existingEmail = await this.repo.findUserByEmail(input.email);
    if (existingEmail) {
      throw new AppError(409, 'Email already registered');
    }
    const dup = await this.repo.findStudentByAcademicNumber(input.academicNumber);
    if (dup) {
      throw new AppError(409, 'Academic number already in use');
    }
    const dept = await this.repo.findDepartment(input.departmentId);
    if (!dept) {
      throw new AppError(400, 'Invalid department');
    }

    const currentSemester = normalizeRegistrationSemester(
      input.currentSemester,
      maxStudyYearsForDepartment(dept.code)
    );
    const passwordHash = await hashPassword(input.password);

    const student = await this.repo.createStudentAccount({
      name: input.name,
      email: input.email,
      passwordHash,
      collegeId: dept.collegeId,
      departmentId: dept.id,
      academicNumber: input.academicNumber,
      currentSemester,
      academicYear: input.academicYear,
    });

    await syncStudentDepartmentEnrollments(prisma, {
      studentId: student.id,
      departmentId: dept.id,
      academicYear: input.academicYear,
    });
    await ensureStudentTuitionInstallments(
      prisma,
      student.id,
      dept.collegeId,
      input.academicYear
    );

    await this.audit?.log({
      userId: actorUserId,
      action: 'CREATE_STUDENT',
      entity: 'students',
      entityId: student.id,
      details: {
        studentName: input.name,
        academicNumber: input.academicNumber,
        departmentId: dept.id,
      },
    });

    const refreshed = await this.repo.findStudentById(student.id);
    return refreshed ?? student;
  }

  async deleteStudent(actorUserId: string, role: UserRole, studentId: string) {
    if (role !== 'AFFAIRS' && role !== 'ADMIN') {
      throw new AppError(403, 'Forbidden');
    }
    const student = await this.repo.findStudentById(studentId);
    if (!student) {
      throw new AppError(404, 'Student not found');
    }
    if (!student.user.active) {
      throw new AppError(400, 'Student account is already inactive');
    }

    const updated = await this.repo.deactivateStudent(studentId);
    await this.audit?.log({
      userId: actorUserId,
      action: 'DEACTIVATE_STUDENT',
      entity: 'students',
      entityId: studentId,
      details: {
        studentName: student.user.name,
        academicNumber: student.academicNumber,
      },
    });
    return updated;
  }

  async getStudentProfilePdf(
    role: UserRole,
    collegeId: string | null,
    studentId: string
  ): Promise<{ absolutePath: string; fileName: string }> {
    if (role !== 'AFFAIRS' && role !== 'ADMIN' && role !== 'MANAGER') {
      throw new AppError(403, 'Forbidden');
    }
    const student = await this.repo.findStudentById(studentId);
    if (!student) {
      throw new AppError(404, 'Student not found');
    }
    if (role === 'MANAGER') {
      if (!collegeId || student.department.collegeId !== collegeId) {
        throw new AppError(403, 'Student not in your college');
      }
    }

    const studyYear = studyYearFromSemester(student.currentSemester);
    const profilesDir = path.join(this.uploadDir, 'private', 'profiles');
    if (!fs.existsSync(profilesDir)) {
      fs.mkdirSync(profilesDir, { recursive: true });
    }
    const fileName = `student-profile-${student.academicNumber}.pdf`;
    const absolutePath = path.join(profilesDir, fileName);

    await generateStudentProfilePdf(
      {
        universityName: 'University Web System',
        studentName: student.user.name,
        email: student.user.email,
        academicNumber: student.academicNumber,
        collegeName: student.department.college.name,
        departmentName: student.department.name,
        academicYear: student.academicYear,
        studyYearLabel: `Year ${studyYear}`,
        currentSemester: student.currentSemester,
        enrolledCourses: student.enrollments.map(
          (e) => `${e.course.code} — ${e.course.name}`
        ),
        accountActive: student.user.active,
        issuedAt: new Date(),
      },
      absolutePath
    );

    return { absolutePath, fileName };
  }

  async requestClearance(
    userId: string,
    role: UserRole,
    input: { confirmPayment: true; paymentReference: string }
  ) {
    if (role !== 'STUDENT' && role !== 'FACULTY') {
      throw new AppError(403, 'Forbidden');
    }
    if (!input.confirmPayment) {
      throw new AppError(400, 'Payment confirmation required');
    }
    const student = await this.repo.findStudentByUserIdWithUser(userId);
    if (!student) {
      throw new AppError(403, 'Student profile required');
    }
    const active = await this.repo.findActiveClearanceForStudent(student.id);
    if (active) {
      throw new AppError(409, 'You already have an active clearance request');
    }
    const paymentReference = input.paymentReference;
    const paidAt = new Date();
    const { clearanceFee } = await getServiceFees(prisma);
    const req = await this.repo.createClearanceRequest({
      studentId: student.id,
      feeAmount: clearanceFee,
      feePaid: true,
      paymentReference,
      paidAt,
    });
    await this.audit?.log({
      userId,
      action: 'REQUEST_CLEARANCE',
      entity: 'clearance_certificate_requests',
      entityId: req.id,
      details: { feeAmount: clearanceFee, paymentReference },
    });
    await this.notify?.notifyClearanceRequested(student.user.name);
    return req;
  }

  async listMyClearances(userId: string, role: UserRole) {
    if (role !== 'STUDENT' && role !== 'FACULTY') {
      throw new AppError(403, 'Forbidden');
    }
    const student = await this.repo.findStudentByUserId(userId);
    if (!student) return [];
    return this.repo.listClearancesForStudent(student.id);
  }

  async listAllClearances(role: UserRole) {
    if (role !== 'AFFAIRS' && role !== 'ADMIN') {
      throw new AppError(403, 'Forbidden');
    }
    return this.repo.listAllClearances();
  }

  async processClearance(
    processorUserId: string,
    role: UserRole,
    id: string,
    input: { action: 'reject'; rejectionReason?: string }
  ) {
    if (role !== 'AFFAIRS' && role !== 'ADMIN') {
      throw new AppError(403, 'Forbidden');
    }
    const row = await this.repo.findClearance(id);
    if (!row) {
      throw new AppError(404, 'Clearance request not found');
    }
    if (row.status !== 'PENDING') {
      throw new AppError(400, 'Request already processed');
    }
    if (!row.feePaid) {
      throw new AppError(400, 'Clearance fee not paid');
    }

    const reason = input.rejectionReason?.trim();
    if (!reason || reason.length < 3) {
      throw new AppError(400, 'Rejection reason is required');
    }

    const updated = await this.repo.updateClearance(id, {
      status: 'REJECTED',
      rejectionReason: reason,
      processedAt: new Date(),
      processedById: processorUserId,
      filePath: null,
      feeRefunded: true,
    });
    await this.audit?.log({
      userId: processorUserId,
      action: 'REJECT_CLEARANCE',
      entity: 'clearance_certificate_requests',
      entityId: id,
    });
    await this.notify?.notifyClearanceRejected(
      row.student.userId,
      reason,
      row.feeAmount
    );
    return updated;
  }

  async deliverClearance(
    processorUserId: string,
    role: UserRole,
    id: string,
    language: 'ar' | 'en'
  ) {
    if (role !== 'AFFAIRS' && role !== 'ADMIN') {
      throw new AppError(403, 'Forbidden');
    }
    const row = await this.repo.findClearance(id);
    if (!row) {
      throw new AppError(404, 'Clearance request not found');
    }
    if (row.status !== 'PENDING') {
      throw new AppError(400, 'Request already processed');
    }
    if (!row.feePaid) {
      throw new AppError(400, 'Clearance fee not paid');
    }

    const clearancesDir = path.join(this.uploadDir, 'private', 'clearances');
    if (!fs.existsSync(clearancesDir)) {
      fs.mkdirSync(clearancesDir, { recursive: true });
    }
    const fileName = `clearance-${id}.pdf`;
    const absolutePath = path.join(clearancesDir, fileName);
    const issuedAt = new Date();

    await generateClearancePdf(
      {
        studentName: row.student.user.name,
        academicNumber: row.student.academicNumber,
        collegeName: row.student.department.college.name,
        departmentName: row.student.department.name,
        academicYear: row.student.academicYear,
        currentSemester: row.student.currentSemester,
        issuedAt,
      },
      absolutePath,
      language
    );

    const filePath = `/uploads/private/clearances/${fileName}`;
    const updated = await this.repo.updateClearance(id, {
      status: 'DELIVERED',
      filePath,
      rejectionReason: null,
      processedAt: issuedAt,
      processedById: processorUserId,
    });
    await this.audit?.log({
      userId: processorUserId,
      action: 'DELIVER_CLEARANCE',
      entity: 'clearance_certificate_requests',
      entityId: id,
      details: { filePath, language },
    });
    await this.notify?.notifyClearanceReady(row.student.userId);
    return updated;
  }

  async getClearanceFile(
    userId: string,
    role: UserRole,
    requestId: string
  ): Promise<{ absolutePath: string; fileName: string }> {
    const row = await this.repo.findClearanceForDownload(requestId);
    if (!row) {
      throw new AppError(404, 'Clearance request not found');
    }
    if (row.status !== 'DELIVERED' || !row.filePath) {
      throw new AppError(400, 'Clearance file is not available');
    }

    const isOwner = row.student.userId === userId;
    const isStaff = role === 'AFFAIRS' || role === 'ADMIN';
    if (!isOwner && !isStaff) {
      throw new AppError(403, 'Forbidden');
    }

    const absolutePath = resolveStoredUploadAbsolutePath(this.uploadDir, row.filePath);
    if (!fs.existsSync(absolutePath)) {
      throw new AppError(404, 'Clearance file missing on server');
    }

    return { absolutePath, fileName: path.basename(absolutePath) };
  }

  getServiceFees() {
    return getServiceFees(prisma);
  }
}
