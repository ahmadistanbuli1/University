import { loadEnv } from '../src/config.js';
import { AcademicRepository } from '../src/domains/academic/academic.repository.js';
import { AcademicService } from '../src/domains/academic/academic.service.js';
import { AiService } from '../src/domains/ai/ai.service.js';
import { prisma } from '../src/lib/prisma.js';

const env = loadEnv();
const academic = new AcademicService(new AcademicRepository(prisma), null, null);
const ai = new AiService(env, prisma, academic);

const result = await ai.suggestAppealWording({
  reason: 'درجتي ناقصة والتصحيح كان غلط',
  courseName: 'برمجة الويب',
  language: 'ar',
});

console.log('length:', result.suggestedReason.length);
console.log('suggested:', result.suggestedReason);

if (result.suggestedReason.length < 20) {
  throw new Error('Suggested reason too short');
}

await prisma.$disconnect();
