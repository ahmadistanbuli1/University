import { loadEnv } from '../src/config.js';
import { AcademicRepository } from '../src/domains/academic/academic.repository.js';
import { AcademicService } from '../src/domains/academic/academic.service.js';
import { AiService } from '../src/domains/ai/ai.service.js';
import { prisma } from '../src/lib/prisma.js';

const env = loadEnv();
const academic = new AcademicService(new AcademicRepository(prisma), null, null);
const ai = new AiService(env, prisma, academic);

const result = await ai.summarizeNews({
  title: 'افتتاح الفصل الدراسي',
  content:
    'أعلنت جامعة المدينة عن بدء الفصل الدراسي الثاني يوم الأحد الموافق 15 سبتمبر. يتضمن البرنامج فعاليات ترحيبية للطلاب الجدد وورش عمل أكاديمية في جميع الكليات. يُرجى من الطلاب مراجعة جداولهم الدراسية عبر البوابة الإلكترونية قبل موعد الحضور الأول.',
  language: 'ar',
});

console.log('summary length:', result.summary.length);
console.log('summary:', result.summary);

if (result.summary.length < 20) {
  throw new Error('Summary too short');
}

await prisma.$disconnect();
