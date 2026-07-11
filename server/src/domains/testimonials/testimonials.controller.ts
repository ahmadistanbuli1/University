import type { Request, Response } from 'express';
import { paramId } from '../../utils/paramId.js';
import { upsertTestimonialSchema } from './testimonials.schemas.js';
import type { TestimonialsService } from './testimonials.service.js';

export class TestimonialsController {
  constructor(private readonly testimonials: TestimonialsService) {}

  listPublic = async (_req: Request, res: Response) => {
    const items = await this.testimonials.listPublic();
    res.json({ items });
  };

  getMine = async (req: Request, res: Response) => {
    const item = await this.testimonials.getMine(req.authUser!.id);
    res.json({ item });
  };

  upsertMine = async (req: Request, res: Response) => {
    const body = upsertTestimonialSchema.parse(req.body);
    const item = await this.testimonials.upsertMine(req.authUser!.id, body);
    res.json({ item });
  };

  deleteByAdmin = async (req: Request, res: Response) => {
    const result = await this.testimonials.deleteByAdmin(paramId(req));
    res.json(result);
  };
}
