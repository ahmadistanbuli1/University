import { randomBytes } from 'node:crypto';
import type { UserRole } from '@prisma/client';
import { AppError } from '../../utils/AppError.js';
import { hashPassword, verifyPassword } from '../../utils/password.js';
import type { AuditService } from '../audit/audit.service.js';
import type { NotificationDispatchService } from '../notifications/notification.service.js';
import type { PasswordResetRepository } from './password-reset.repository.js';

const RESET_CODE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function generateResetCode(): string {
  return randomBytes(4).toString('hex').toUpperCase();
}

export class PasswordResetService {
  constructor(
    private readonly repo: PasswordResetRepository,
    private readonly audit: AuditService | null,
    private readonly notify: NotificationDispatchService | null
  ) {}

  async submitRequest(input: {
    email: string;
    note?: string;
    universityIdPhotoPath: string;
    nationalIdPhotoPath: string;
  }) {
    const user = await this.repo.findUserByEmail(input.email.trim().toLowerCase());
    if (!user || user.role !== 'STUDENT' || user.active === false) {
      throw new AppError(404, 'No student account found for this email');
    }

    const pending = await this.repo.findPendingByUserId(user.id);
    if (pending) {
      throw new AppError(409, 'A password reset request is already pending review');
    }

    const approved = await this.repo.findApprovedByUserId(user.id);
    if (approved) {
      throw new AppError(
        409,
        'An approved reset is waiting. Use the reset page with your verification code.'
      );
    }

    const created = await this.repo.createRequest({
      userId: user.id,
      universityIdPhotoPath: input.universityIdPhotoPath,
      nationalIdPhotoPath: input.nationalIdPhotoPath,
      note: input.note,
    });

    await this.audit?.log({
      userId: user.id,
      action: 'PASSWORD_RESET_REQUEST',
      entity: 'password_reset_requests',
      entityId: created.id,
    });

    await this.notify?.notifyPasswordResetRequested(user.name);

    return {
      id: created.id,
      status: created.status,
      submittedAt: created.submittedAt,
    };
  }

  async listPending(_role: UserRole) {
    return this.repo.listPending();
  }

  async reviewRequest(
    reviewerId: string,
    role: UserRole,
    id: string,
    input: { status: 'APPROVED' | 'REJECTED'; rejectionReason?: string }
  ) {
    if (role !== 'AFFAIRS' && role !== 'ADMIN') {
      throw new AppError(403, 'Forbidden');
    }

    const row = await this.repo.findById(id);
    if (!row) {
      throw new AppError(404, 'Request not found');
    }
    if (row.status !== 'PENDING') {
      throw new AppError(400, 'Request already reviewed');
    }

    if (input.status === 'REJECTED') {
      const updated = await this.repo.updateRequest(id, {
        status: 'REJECTED',
        rejectionReason: input.rejectionReason?.trim() || 'Request rejected',
        reviewedAt: new Date(),
        reviewedById: reviewerId,
      });
      await this.audit?.log({
        userId: reviewerId,
        action: 'PASSWORD_RESET_REJECT',
        entity: 'password_reset_requests',
        entityId: id,
      });
      await this.notify?.notifyPasswordResetRejected(row.userId);
      return { ...updated, resetCode: null };
    }

    const resetCode = generateResetCode();
    const resetCodeHash = await hashPassword(resetCode);
    const updated = await this.repo.updateRequest(id, {
      status: 'APPROVED',
      resetCodeHash,
      resetCodeExpiresAt: new Date(Date.now() + RESET_CODE_TTL_MS),
      reviewedAt: new Date(),
      reviewedById: reviewerId,
      rejectionReason: null,
    });

    await this.audit?.log({
      userId: reviewerId,
      action: 'PASSWORD_RESET_APPROVE',
      entity: 'password_reset_requests',
      entityId: id,
    });

    await this.notify?.notifyPasswordResetApproved(row.userId);

    return { ...updated, resetCode };
  }

  async completeReset(input: {
    email: string;
    resetCode: string;
    newPassword: string;
  }) {
    const user = await this.repo.findUserByEmail(input.email.trim().toLowerCase());
    if (!user || user.role !== 'STUDENT' || user.active === false) {
      throw new AppError(400, 'Invalid reset credentials');
    }

    const approved = await this.repo.findApprovedByUserId(user.id);
    if (!approved?.resetCodeHash || !approved.resetCodeExpiresAt) {
      throw new AppError(400, 'No approved reset request found');
    }
    if (approved.resetCodeExpiresAt.getTime() < Date.now()) {
      throw new AppError(400, 'Reset code has expired. Submit a new request.');
    }

    const codeOk = await verifyPassword(input.resetCode.trim().toUpperCase(), approved.resetCodeHash);
    if (!codeOk) {
      throw new AppError(400, 'Invalid reset credentials');
    }

    const hashed = await hashPassword(input.newPassword);
    await this.repo.updateUserPassword(user.id, hashed);
    await this.repo.updateRequest(approved.id, {
      status: 'COMPLETED',
      resetCodeHash: null,
      resetCodeExpiresAt: null,
      completedAt: new Date(),
    });

    await this.audit?.log({
      userId: user.id,
      action: 'PASSWORD_RESET_COMPLETE',
      entity: 'password_reset_requests',
      entityId: approved.id,
    });

    return { success: true };
  }

  async getPhotoPath(
    requestId: string,
    role: UserRole,
    userId: string,
    kind: 'university' | 'national'
  ) {
    if (role !== 'AFFAIRS' && role !== 'ADMIN') {
      throw new AppError(403, 'Forbidden');
    }
    const row = await this.repo.findById(requestId);
    if (!row) {
      throw new AppError(404, 'Request not found');
    }
    void userId;
    return kind === 'university' ? row.universityIdPhotoPath : row.nationalIdPhotoPath;
  }
}
