import type { PrismaClient } from '@prisma/client';

const listInclude = {
  user: {
    select: {
      name: true,
      studentProfile: {
        select: {
          department: {
            select: {
              name: true,
              college: { select: { name: true } },
            },
          },
        },
      },
    },
  },
} as const;

export class TestimonialsRepository {
  constructor(private readonly db: PrismaClient) {}

  listPublic(limit = 50) {
    return this.db.universityTestimonial.findMany({
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: listInclude,
    });
  }

  findByUserId(userId: string) {
    return this.db.universityTestimonial.findUnique({
      where: { userId },
      include: listInclude,
    });
  }

  upsert(userId: string, data: { rating: number; comment: string }) {
    return this.db.universityTestimonial.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
      include: listInclude,
    });
  }

  deleteById(id: string) {
    return this.db.universityTestimonial.delete({ where: { id } });
  }

  findById(id: string) {
    return this.db.universityTestimonial.findUnique({ where: { id } });
  }
}

export function mapTestimonialRow(row: {
  id: string;
  rating: number;
  comment: string;
  createdAt: Date;
  user: {
    name: string;
    studentProfile?: {
      department?: { name?: string; college?: { name?: string } | null } | null;
    } | null;
  };
}) {
  const college =
    row.user.studentProfile?.department?.college?.name ??
    row.user.studentProfile?.department?.name ??
    null;
  return {
    id: row.id,
    rating: row.rating,
    comment: row.comment,
    createdAt: row.createdAt.toISOString(),
    studentName: row.user.name,
    collegeName: college,
  };
}
