import { loadEnv } from '../src/config.js';
import { AiService } from '../src/domains/ai/ai.service.js';
import { prisma } from '../src/lib/prisma.js';

const env = loadEnv();
const ai = new AiService(env, prisma);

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
