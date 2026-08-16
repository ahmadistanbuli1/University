import { loadEnv } from '../src/config.js';
import { AcademicRepository } from '../src/domains/academic/academic.repository.js';
import { AcademicService } from '../src/domains/academic/academic.service.js';
import { AiService } from '../src/domains/ai/ai.service.js';
import { prisma } from '../src/lib/prisma.js';

const env = loadEnv();
const academic = new AcademicService(new AcademicRepository(prisma), null, null);
const ai = new AiService(env, prisma, academic);

const email = process.argv[2]?.trim();
if (!email) {
  console.error('Usage: tsx scripts/test-ai-academic-standing.ts <student-email>');
  process.exit(1);
}

const user = await prisma.user.findUnique({ where: { email } });
if (!user || user.role !== 'STUDENT') {
  throw new Error(`Student user not found for email: ${email}`);
}

const result = await ai.explainAcademicStanding(user.id, { language: 'ar' });

console.log('length:', result.explanation.length);
console.log('explanation:', result.explanation);

if (result.explanation.length < 40) {
  throw new Error('Explanation too short');
}

await prisma.$disconnect();
