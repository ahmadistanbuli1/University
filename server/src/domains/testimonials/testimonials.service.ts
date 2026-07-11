import { AppError } from '../../utils/AppError.js';
import { mapTestimonialRow, type TestimonialsRepository } from './testimonials.repository.js';
import type { UpsertTestimonialInput } from './testimonials.schemas.js';

export class TestimonialsService {
  constructor(private readonly repo: TestimonialsRepository) {}

  async listPublic() {
    const rows = await this.repo.listPublic();
    return rows.map(mapTestimonialRow);
  }

  async getMine(userId: string) {
    const row = await this.repo.findByUserId(userId);
    return row ? mapTestimonialRow(row) : null;
  }

  async upsertMine(userId: string, input: UpsertTestimonialInput) {
    const row = await this.repo.upsert(userId, input);
    return mapTestimonialRow(row);
  }

  async deleteByAdmin(id: string) {
    const existing = await this.repo.findById(id);
    if (!existing) {
      throw new AppError(404, 'Testimonial not found');
    }
    await this.repo.deleteById(id);
    return { deleted: true };
  }
}
