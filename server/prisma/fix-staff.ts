import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('Password123!', 10);

  const users = [
    { name: 'System Admin', email: 'admin@university.edu', role: UserRole.ADMIN },
    { name: 'Student Affairs', email: 'affairs@university.edu', role: UserRole.AFFAIRS },
    { name: 'Head Librarian', email: 'librarian@university.edu', role: UserRole.LIBRARIAN },
  ] as const;

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      create: { name: u.name, email: u.email, password, role: u.role, active: true },
      update: { name: u.name, password, role: u.role, active: true },
    });
    console.log('OK:', u.email);
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
