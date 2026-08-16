import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { TestimonialItem } from '../../api/hooks.js';
import { cn } from '../../lib/cn.js';
import { AnimatedTestimonials } from '../ui/animated-testimonials.js';

type TestimonialsSliderProps = {
  items: TestimonialItem[];
  className?: string;
};

export function TestimonialsSlider({ items, className }: TestimonialsSliderProps) {
  const { t } = useTranslation('common');

  const testimonials = useMemo(
    () =>
      items.map((item) => ({
        quote: item.comment,
        name: item.studentName,
        designation: item.collegeName ?? '',
        rating: item.rating,
      })),
    [items]
  );

  if (items.length === 0) {
    return (
      <p className="m-0 rounded-2xl border border-dashed border-zinc-300/80 py-12 text-center text-sm text-zinc-500 dark:border-white/15">
        {t('homeTestimonialsEmpty')}
      </p>
    );
  }

  return (
    <div className={cn('relative', className)}>
      <AnimatedTestimonials testimonials={testimonials} autoplay />
    </div>
  );
}
