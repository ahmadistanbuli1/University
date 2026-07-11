import fs from 'node:fs';
import type { Request, Response } from 'express';
import { resolveStoredUploadAbsolutePath } from '../../lib/upload-paths.js';
import { storedUploadUrl } from '../../lib/multer-upload.js';
import { paramId } from '../../utils/paramId.js';
import {
  completePasswordResetSchema,
  reviewPasswordResetSchema,
  submitPasswordResetRequestSchema,
} from './password-reset.schemas.js';
import type { PasswordResetService } from './password-reset.service.js';

export class PasswordResetController {
  constructor(
    private readonly svc: PasswordResetService,
    private readonly uploadRoot: string
  ) {}

  submit = async (req: Request, res: Response) => {
    const body = submitPasswordResetRequestSchema.parse(req.body);
    const files = req.files as
      | { universityIdPhoto?: Express.Multer.File[]; nationalIdPhoto?: Express.Multer.File[] }
      | undefined;
    const uniFile = files?.universityIdPhoto?.[0];
    const nationalFile = files?.nationalIdPhoto?.[0];
    if (!uniFile || !nationalFile) {
      res.status(400).json({ error: 'Both ID photos are required' });
      return;
    }
    const created = await this.svc.submitRequest({
      email: body.email,
      note: body.note,
      universityIdPhotoPath: storedUploadUrl('password-resets', uniFile.filename),
      nationalIdPhotoPath: storedUploadUrl('password-resets', nationalFile.filename),
    });
    res.status(201).json(created);
  };

  listPending = async (req: Request, res: Response) => {
    const list = await this.svc.listPending(req.authUser!.role);
    res.json(list);
  };

  review = async (req: Request, res: Response) => {
    const body = reviewPasswordResetSchema.parse(req.body);
    const updated = await this.svc.reviewRequest(
      req.authUser!.id,
      req.authUser!.role,
      paramId(req),
      body
    );
    res.json(updated);
  };

  complete = async (req: Request, res: Response) => {
    const body = completePasswordResetSchema.parse(req.body);
    const result = await this.svc.completeReset({
      email: body.email,
      resetCode: body.resetCode,
      newPassword: body.newPassword,
    });
    res.json(result);
  };

  downloadPhoto = async (req: Request, res: Response) => {
    const kind = req.params.kind === 'national' ? 'national' : 'university';
    const storedPath = await this.svc.getPhotoPath(
      paramId(req),
      req.authUser!.role,
      req.authUser!.id,
      kind
    );
    const absolute = resolveStoredUploadAbsolutePath(this.uploadRoot, storedPath);
    if (!fs.existsSync(absolute)) {
      res.status(404).json({ error: 'File not found' });
      return;
    }
    res.sendFile(absolute);
  };
}
