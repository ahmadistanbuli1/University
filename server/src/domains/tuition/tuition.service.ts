import type { UserRole } from '@prisma/client';
import { AppError } from '../../utils/AppError.js';
import { resolveStudentSemesterTuition, getTuitionPaymentGates, assertSemesterPaymentOpen } from '../../lib/financial-settings.js';
import { prisma } from '../../lib/prisma.js';
import type { AuditService } from '../audit/audit.service.js';
import type { NotificationDispatchService } from '../notifications/notification.service.js';
import type { TuitionRepository } from './tuition.repository.js';

function installmentStatus(amountDue: number, amountPaid: number): 'PENDING' | 'PARTIAL' | 'PAID' {
  if (amountPaid <= 0) return 'PENDING';
  if (amountPaid >= amountDue - 0.01) return 'PAID';
  return 'PARTIAL';
}

function genReference() {
  return `SPU-PAY-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

async function assertFirstSemesterPaid(
  repo: TuitionRepository,
  studentId: string,
  academicYear: string
) {
  const first = await repo.findInstallmentBySemesterKey(studentId, academicYear, 'semester-1');
  if (!first) return;
  const due = Number(first.amountDue);
  const paid = Number(first.amountPaid);
  if (installmentStatus(due, paid) !== 'PAID') {
    throw new AppError(
      400,
      'You must complete first semester tuition before paying the second semester.',
      'TUITION_SEMESTER_ORDER'
    );
  }
}

export class TuitionService {
  constructor(
    private readonly repo: TuitionRepository,
    private readonly audit: AuditService | null,
    private readonly notify: NotificationDispatchService | null
  ) {}

  async getMySummary(userId: string, role: UserRole) {
    if (role !== 'STUDENT' && role !== 'FACULTY') {
      throw new AppError(403, 'Forbidden');
    }
    const student = await this.repo.findStudentByUserId(userId);
    if (!student) {
      return {
        totalDue: 0,
        totalPaid: 0,
        totalRemaining: 0,
        overallStatus: 'PAID' as const,
        installments: [],
        paymentGates: { semester1Open: false, semester2Open: false },
        collegeConfig: null,
      };
    }

    const installments = await this.repo.listInstallments(student.id);
    let totalDue = 0;
    let totalPaid = 0;
    const rows = installments.map((i: (typeof installments)[number]) => {
      const due = Number(i.amountDue);
      const paid = Number(i.amountPaid);
      totalDue += due;
      totalPaid += paid;
      return {
        id: i.id,
        academicYear: i.academicYear,
        semesterKey: i.semesterKey,
        label: i.label,
        amountDue: due,
        amountPaid: paid,
        remaining: Math.max(0, due - paid),
        status: i.status,
      };
    });

    const collegeConfig = await resolveStudentSemesterTuition(
      prisma,
      student.department.collegeId,
      student.currentSemester
    );

    const paymentGates = await getTuitionPaymentGates(prisma);

    const totalRemaining = Math.max(0, totalDue - totalPaid);
    const overallStatus =
      totalRemaining <= 0 ? 'PAID' : totalPaid > 0 ? 'PARTIAL' : 'PENDING';

    return {
      totalDue,
      totalPaid,
      totalRemaining,
      overallStatus,
      installments: rows,
      paymentGates,
      collegeConfig: {
        totalAmount: collegeConfig.annualAmount,
        semesterAmount: collegeConfig.semesterAmount,
        studyYear: collegeConfig.studyYear,
      },
    };
  }

  async getInstallmentForPay(userId: string, role: UserRole, installmentId: string) {
    if (role !== 'STUDENT' && role !== 'FACULTY') {
      throw new AppError(403, 'Forbidden');
    }
    const student = await this.repo.findStudentByUserId(userId);
    if (!student) throw new AppError(403, 'Student profile required');

    const inst = await this.repo.findInstallment(installmentId);
    if (!inst || inst.studentId !== student.id) {
      throw new AppError(404, 'Installment not found');
    }

    if (inst.semesterKey === 'semester-2') {
      await assertFirstSemesterPaid(this.repo, student.id, inst.academicYear);
    }

    const paymentGates = await getTuitionPaymentGates(prisma);
    const gateMessage = assertSemesterPaymentOpen(inst.semesterKey, paymentGates);
    if (gateMessage) {
      throw new AppError(403, gateMessage, 'TUITION_PAYMENT_CLOSED');
    }

    const due = Number(inst.amountDue);
    const paid = Number(inst.amountPaid);
    return {
      installment: {
        id: inst.id,
        label: inst.label,
        semesterKey: inst.semesterKey,
        academicYear: inst.academicYear,
        amountDue: due,
        amountPaid: paid,
        remaining: Math.max(0, due - paid),
        status: inst.status,
      },
      student: {
        name: student.user.name,
        academicNumber: student.academicNumber,
      },
    };
  }

  async simulatePayment(
    userId: string,
    role: UserRole,
    installmentId: string,
    referenceCode?: string
  ) {
    if (role !== 'STUDENT' && role !== 'FACULTY') {
      throw new AppError(403, 'Forbidden');
    }
    const student = await this.repo.findStudentByUserId(userId);
    if (!student) throw new AppError(403, 'Student profile required');

    const inst = await this.repo.findInstallment(installmentId);
    if (!inst || inst.studentId !== student.id) {
      throw new AppError(404, 'Installment not found');
    }

    if (inst.semesterKey === 'semester-2') {
      await assertFirstSemesterPaid(this.repo, student.id, inst.academicYear);
    }

    const paymentGates = await getTuitionPaymentGates(prisma);
    const gateMessage = assertSemesterPaymentOpen(inst.semesterKey, paymentGates);
    if (gateMessage) {
      throw new AppError(403, gateMessage, 'TUITION_PAYMENT_CLOSED');
    }

    const due = Number(inst.amountDue);
    const paid = Number(inst.amountPaid);
    const remaining = Math.max(0, due - paid);
    if (remaining <= 0) {
      throw new AppError(400, 'Installment already paid');
    }

    const referenceCodeFinal = referenceCode?.trim() || genReference();
    await this.repo.createPayment({
      studentId: student.id,
      installmentId: inst.id,
      amount: remaining,
      referenceCode: referenceCodeFinal,
    });

    const newPaid = paid + remaining;
    const status = installmentStatus(due, newPaid);
    await this.repo.updateInstallmentPaid(inst.id, remaining, status);

    await this.audit?.log({
      userId,
      action: 'TUITION_PAYMENT',
      entity: 'tuition_payments',
      entityId: referenceCodeFinal,
      details: { installmentId, amount: remaining },
    });

    return {
      success: true,
      referenceCode: referenceCodeFinal,
      amountPaid: remaining,
      paidAt: new Date().toISOString(),
      installmentStatus: status,
    };
  }

  async submitDiscountRequest(
    userId: string,
    role: UserRole,
    input: { type: 'MARTYR_RELATIVE' | 'ACADEMIC_EXCELLENCE' | 'HUMANITARIAN'; notes?: string },
    proofFilePath?: string
  ) {
    if (role !== 'STUDENT' && role !== 'FACULTY') {
      throw new AppError(403, 'Forbidden');
    }
    const student = await this.repo.findStudentByUserId(userId);
    if (!student) throw new AppError(403, 'Student profile required');

    const req = await this.repo.createDiscountRequest({
      studentId: student.id,
      type: input.type,
      notes: input.notes,
      proofFilePath,
    });

    await this.audit?.log({
      userId,
      action: 'DISCOUNT_REQUEST',
      entity: 'discount_requests',
      entityId: req.id,
    });
    await this.notify?.notifyDiscountRequested(student.user.name);

    return req;
  }

  async listDiscountRequests(role: UserRole) {
    if (role !== 'ADMIN') {
      throw new AppError(403, 'Forbidden');
    }
    return this.repo.listDiscountRequests();
  }

  async listMyDiscountRequests(userId: string, role: UserRole) {
    if (role !== 'STUDENT' && role !== 'FACULTY') {
      throw new AppError(403, 'Forbidden');
    }
    const student = await this.repo.findStudentByUserId(userId);
    if (!student) return [];
    return this.repo.listMyDiscountRequests(student.id);
  }

  async getDiscountProofPath(userId: string, role: UserRole, discountId: string) {
    const row = await this.repo.findDiscountRequest(discountId);
    if (!row) {
      throw new AppError(404, 'Request not found');
    }
    if (!row.proofFilePath) {
      throw new AppError(404, 'Proof file not found');
    }

    const isOwner = row.student.userId === userId;
    if (!isOwner && role !== 'ADMIN') {
      throw new AppError(403, 'Forbidden');
    }

    return row.proofFilePath;
  }

  async reviewDiscountRequest(
    adminId: string,
    role: UserRole,
    id: string,
    input: {
      status: 'APPROVED' | 'REJECTED';
      discountPercent?: number;
      discountAmount?: number;
      adminResponse?: string;
    }
  ) {
    if (role !== 'ADMIN') {
      throw new AppError(403, 'Forbidden');
    }

    const existing = await this.repo.findDiscountRequest(id);
    if (!existing) throw new AppError(404, 'Request not found');
    if (existing.status !== 'PENDING') {
      throw new AppError(400, 'Request already reviewed');
    }

    let discountAmount: number | null = null;
    let discountPercent: number | null = null;

    if (input.status === 'APPROVED') {
      discountPercent = input.discountPercent ?? null;
      discountAmount = input.discountAmount ?? null;
      if (discountPercent != null && discountAmount == null) {
        const installments = await this.repo.listInstallments(existing.studentId);
        const base = installments.reduce(
          (s: number, i: (typeof installments)[number]) => s + Number(i.amountDue),
          0
        );
        discountAmount = Math.round((base * discountPercent) / 100);
      }
      if (discountAmount != null && discountAmount > 0) {
        await this.repo.reducePendingInstallmentDues(existing.studentId, discountAmount);
      }
    }

    const updated = await this.repo.updateDiscountRequest(id, {
      status: input.status,
      discountPercent,
      discountAmount,
      adminResponse: input.adminResponse ?? null,
      reviewedAt: new Date(),
    });

    await this.audit?.log({
      userId: adminId,
      action: 'REVIEW_DISCOUNT',
      entity: 'discount_requests',
      entityId: id,
      details: { status: input.status },
    });
    await this.notify?.notifyDiscountResolved(existing.student.userId, input.status);

    return updated;
  }
}
