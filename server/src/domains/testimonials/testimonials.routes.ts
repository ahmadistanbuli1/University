import { Router } from 'express';
import type { RequestHandler } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { requireRoles } from '../../middleware/requireRoles.js';
import type { TestimonialsController } from './testimonials.controller.js';

export function createTestimonialsRouter(
  controller: TestimonialsController,
  authenticate: RequestHandler
) {
  const r = Router();

  r.get('/', asyncHandler(controller.listPublic.bind(controller)));

  r.get(
    '/me',
    authenticate,
    requireRoles('STUDENT', 'FACULTY'),
    asyncHandler(controller.getMine.bind(controller))
  );

  r.put(
    '/me',
    authenticate,
    requireRoles('STUDENT', 'FACULTY'),
    asyncHandler(controller.upsertMine.bind(controller))
  );

  r.delete(
    '/:id',
    authenticate,
    requireRoles('ADMIN'),
    asyncHandler(controller.deleteByAdmin.bind(controller))
  );

  return r;
}
