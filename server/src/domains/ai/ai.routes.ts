import { Router } from 'express';
import type { RequestHandler } from 'express';
import rateLimit from 'express-rate-limit';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { requireRoles } from '../../middleware/requireRoles.js';
import type { AiController } from './ai.controller.js';

export function createAiRouter(controller: AiController, authenticate: RequestHandler) {
  const r = Router();

  const publicLimiter = rateLimit({
    windowMs: 60_000,
    max: 8,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many AI requests. Please wait a moment.' },
  });

  const staffLimiter = rateLimit({
    windowMs: 60_000,
    max: 12,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many AI requests. Please wait a moment.' },
  });

  const studentLimiter = rateLimit({
    windowMs: 60_000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many AI requests. Please wait a moment.' },
  });

  r.post(
    '/public/summarize-news/:id',
    publicLimiter,
    asyncHandler(controller.summarizePublicNews.bind(controller))
  );

  r.post(
    '/public/faq-chat',
    publicLimiter,
    asyncHandler(controller.answerFaq.bind(controller))
  );

  const student = Router();
  student.use(authenticate);
  student.use(studentLimiter);
  student.post(
    '/suggest-appeal-wording',
    requireRoles('STUDENT', 'FACULTY'),
    asyncHandler(controller.suggestAppealWording.bind(controller))
  );
  student.post(
    '/explain-academic-standing',
    requireRoles('STUDENT'),
    asyncHandler(controller.explainAcademicStanding.bind(controller))
  );
  r.use(student);

  const staff = Router();
  staff.use(authenticate);
  staff.use(staffLimiter);
  staff.post(
    '/summarize-news',
    requireRoles('ADMIN', 'MANAGER', 'AFFAIRS'),
    asyncHandler(controller.summarizeNews.bind(controller))
  );
  r.use(staff);

  return r;
}
