import type { PrismaClient } from '@prisma/client';

export class PasswordResetRepository {
  constructor(private readonly db: PrismaClient) {}

  findUserByEmail(email: string) {
    return this.db.user.findUnique({
      where: { email },
      include: { studentProfile: true },
    });
  }

  findUserById(id: string) {
    return this.db.user.findUnique({ where: { id } });
  }

  findPendingByUserId(userId: string) {
    return this.db.passwordResetRequest.findFirst({
      where: { userId, status: 'PENDING' },
    });
  }

  findApprovedByUserId(userId: string) {
    return this.db.passwordResetRequest.findFirst({
      where: { userId, status: 'APPROVED' },
      orderBy: { reviewedAt: 'desc' },
    });
  }

  createRequest(data: {
    userId: string;
    universityIdPhotoPath: string;
    nationalIdPhotoPath: string;
    note?: string;
  }) {
    return this.db.passwordResetRequest.create({
      data,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            studentProfile: { include: { department: true } },
          },
        },
      },
    });
  }

  listPending() {
    return this.db.passwordResetRequest.findMany({
      where: { status: 'PENDING' },
      orderBy: { submittedAt: 'asc' },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            studentProfile: { include: { department: true } },
          },
        },
      },
    });
  }

  findById(id: string) {
    return this.db.passwordResetRequest.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            studentProfile: { include: { department: true } },
          },
        },
      },
    });
  }

  updateRequest(
    id: string,
    data: {
      status: 'APPROVED' | 'REJECTED' | 'COMPLETED';
      rejectionReason?: string | null;
      resetCodeHash?: string | null;
      resetCodeExpiresAt?: Date | null;
      reviewedAt?: Date;
      reviewedById?: string;
      completedAt?: Date;
    }
  ) {
    return this.db.passwordResetRequest.update({
      where: { id },
      data,
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
      },
    });
  }

  updateUserPassword(userId: string, passwordHash: string) {
    return this.db.user.update({
      where: { id: userId },
      data: { password: passwordHash },
    });
  }
}
