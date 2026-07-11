import { z } from 'zod';

export const upsertTestimonialSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().min(10, 'Comment too short').max(1000),
});

export type UpsertTestimonialInput = z.infer<typeof upsertTestimonialSchema>;
