import { ArrowLeft, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn.js';
import { StarRating } from './StarRating.js';

export type AnimatedTestimonial = {
  quote: string;
  name: string;
  designation: string;
  rating?: number;
};

type AnimatedTestimonialsProps = {
  testimonials: AnimatedTestimonial[];
  autoplay?: boolean;
  className?: string;
};

const AVATAR_TONES = [
  'from-brand to-brand-light',
  'from-brand-light to-brand-secondary',
  'from-brand to-brand-secondary',
  'from-brand-dark to-brand',
  'from-brand-secondary to-brand',
] as const;

function avatarInitial(name: string) {
  return name.trim().charAt(0).toUpperCase() || '?';
}

export function AnimatedTestimonials({
  testimonials,
  autoplay = true,
  className,
}: AnimatedTestimonialsProps) {
  const { t, i18n } = useTranslation('common');
  const isRtl = i18n.dir() === 'rtl';
  const [active, setActive] = useState(0);

  const rotations = useMemo(
    () => testimonials.map((_, i) => ((i * 7) % 21) - 10),
    [testimonials]
  );

  const handleNext = () => {
    setActive((prev) => (prev + 1) % testimonials.length);
  };

  const handlePrev = () => {
    setActive((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const isActive = (index: number) => index === active;

  useEffect(() => {
    if (!autoplay || testimonials.length <= 1) return;
    const interval = window.setInterval(handleNext, 5000);
    return () => window.clearInterval(interval);
  }, [autoplay, testimonials.length, active]);

  if (testimonials.length === 0) return null;

  const current = testimonials[active]!;

  return (
    <div
      className={cn(
        'mx-auto max-w-sm px-2 py-4 font-sans antialiased md:max-w-4xl md:px-4',
        className
      )}
    >
      <div className="relative grid grid-cols-1 gap-12 md:grid-cols-2 md:gap-16">
        <div>
          <div className="relative h-72 w-full sm:h-80">
            <AnimatePresence>
              {testimonials.map((testimonial, index) => (
                <motion.div
                  key={`${testimonial.name}-${index}`}
                  initial={{
                    opacity: 0,
                    scale: 0.9,
                    z: -100,
                    rotate: rotations[index] ?? 0,
                  }}
                  animate={{
                    opacity: isActive(index) ? 1 : 0.7,
                    scale: isActive(index) ? 1 : 0.95,
                    z: isActive(index) ? 0 : -100,
                    rotate: isActive(index) ? 0 : rotations[index] ?? 0,
                    zIndex: isActive(index) ? 40 : testimonials.length + 2 - index,
                    y: isActive(index) ? [0, -40, 0] : 0,
                  }}
                  exit={{
                    opacity: 0,
                    scale: 0.9,
                    z: 100,
                    rotate: rotations[index] ?? 0,
                  }}
                  transition={{
                    duration: 0.4,
                    ease: 'easeInOut',
                  }}
                  className="absolute inset-0 origin-bottom"
                >
                  <div
                    className={cn(
                      'flex h-full w-full items-center justify-center rounded-3xl bg-gradient-to-br shadow-xl ring-1 ring-black/5 dark:ring-white/10',
                      AVATAR_TONES[index % AVATAR_TONES.length]
                    )}
                    aria-hidden
                  >
                    <span className="select-none text-7xl font-black text-white/95 sm:text-8xl">
                      {avatarInitial(testimonial.name)}
                    </span>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <div className="flex flex-col justify-between py-2 md:py-4">
          <motion.div
            key={active}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
          >
            <h3 className="m-0 text-2xl font-bold text-zinc-900 dark:text-white">
              {current.name}
            </h3>
            {current.designation ? (
              <p className="m-0 mt-1 text-sm text-brand dark:text-brand-light">
                {current.designation}
              </p>
            ) : null}
            {current.rating != null ? (
              <StarRating value={current.rating} readOnly className="mt-3" />
            ) : null}
            <motion.p className="mt-6 text-base leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-lg">
              {current.quote.split(/\s+/).map((word, index) => (
                <motion.span
                  key={`${active}-${index}-${word}`}
                  initial={{
                    filter: 'blur(10px)',
                    opacity: 0,
                    y: 5,
                  }}
                  animate={{
                    filter: 'blur(0px)',
                    opacity: 1,
                    y: 0,
                  }}
                  transition={{
                    duration: 0.2,
                    ease: 'easeInOut',
                    delay: 0.02 * index,
                  }}
                  className="inline-block"
                >
                  {word}&nbsp;
                </motion.span>
              ))}
            </motion.p>
          </motion.div>

          {testimonials.length > 1 ? (
            <div className="flex gap-3 pt-10 md:pt-4">
              <button
                type="button"
                onClick={handlePrev}
                className="group/button flex size-10 items-center justify-center rounded-full bg-zinc-100 transition hover:bg-brand/10 dark:bg-zinc-800 dark:hover:bg-brand/20"
                aria-label={t('homeTestimonialsPrev')}
              >
                {isRtl ? (
                  <ArrowRight className="size-5 text-zinc-900 transition-transform duration-300 group-hover/button:rotate-12 dark:text-zinc-300" />
                ) : (
                  <ArrowLeft className="size-5 text-zinc-900 transition-transform duration-300 group-hover/button:rotate-12 dark:text-zinc-300" />
                )}
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="group/button flex size-10 items-center justify-center rounded-full bg-zinc-100 transition hover:bg-brand/10 dark:bg-zinc-800 dark:hover:bg-brand/20"
                aria-label={t('homeTestimonialsNext')}
              >
                {isRtl ? (
                  <ArrowLeft className="size-5 text-zinc-900 transition-transform duration-300 group-hover/button:-rotate-12 dark:text-zinc-300" />
                ) : (
                  <ArrowRight className="size-5 text-zinc-900 transition-transform duration-300 group-hover/button:-rotate-12 dark:text-zinc-300" />
                )}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
