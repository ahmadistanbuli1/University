import { Router } from 'express';
import type { RequestHandler } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { validateUploadMagic } from '../../lib/file-magic.js';
import { createDiskUpload } from '../../lib/multer-upload.js';
import { requireRoles } from '../../middleware/requireRoles.js';
import { authPasswordResetLimiter } from '../../middleware/rate-limit.js';
import type { Env } from '../../config.js';
import type { PasswordResetController } from './password-reset.controller.js';

const ID_PHOTO_MAGIC = ['jpeg', 'png', 'webp', 'gif'] as const;

export function createPasswordResetRouter(
  controller: PasswordResetController,
  authenticate: RequestHandler,
  env: Env
) {
  const r = Router();
  const upload = createDiskUpload(env.UPLOAD_DIR, {
    category: 'password-resets',
    maxBytes: 8 * 1024 * 1024,
    allowedMagic: [...ID_PHOTO_MAGIC],
    allowedMime: /^image\/(jpeg|png|webp|gif)$/,
  });
  const validateIdMagic = validateUploadMagic([...ID_PHOTO_MAGIC]);

  r.post(
    '/requests',
    authPasswordResetLimiter,
    upload.fields([
      { name: 'universityIdPhoto', maxCount: 1 },
      { name: 'nationalIdPhoto', maxCount: 1 },
    ]),
    validateIdMagic,
    asyncHandler(controller.submit.bind(controller))
  );

  r.post('/complete', authPasswordResetLimiter, asyncHandler(controller.complete.bind(controller)));

  r.use(authenticate);

  r.get(
    '/requests',
    requireRoles('AFFAIRS', 'ADMIN'),
    asyncHandler(controller.listPending.bind(controller))
  );
  r.patch(
    '/requests/:id/review',
    requireRoles('AFFAIRS', 'ADMIN'),
    asyncHandler(controller.review.bind(controller))
  );
  r.get(
    '/requests/:id/photos/:kind',
    requireRoles('AFFAIRS', 'ADMIN'),
    asyncHandler(controller.downloadPhoto.bind(controller))
  );

  return r;
}
