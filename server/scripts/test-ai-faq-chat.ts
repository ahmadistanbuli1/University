import { loadEnv } from '../src/config.js';
import { AcademicRepository } from '../src/domains/academic/academic.repository.js';
import { AcademicService } from '../src/domains/academic/academic.service.js';
import { AiService } from '../src/domains/ai/ai.service.js';
import { prisma } from '../src/lib/prisma.js';

const env = loadEnv();
const academic = new AcademicService(new AcademicRepository(prisma), null, null);
const ai = new AiService(env, prisma, academic);

const result = await ai.answerFaq({
  question: 'كيف أقدّم تظلماً على درجتي؟',
  language: 'ar',
});

console.log('answer length:', result.answer.length);
console.log('answer:', result.answer);

if (result.answer.length < 15) {
  throw new Error('Answer too short');
}

await prisma.$disconnect();
