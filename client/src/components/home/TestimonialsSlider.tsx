import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { TestimonialItem } from '../../api/hooks.js';
import { useAppSelector } from '../../hooks/redux.js';
import { cn } from '../../lib/cn.js';
import BorderGlow from '../ui/BorderGlow.js';
import { StarRating } from '../ui/StarRating.js';

type TestimonialsSliderProps = {
  items: TestimonialItem[];
  className?: string;
};

function avatarInitial(name: string) {
  return name.trim().charAt(0).toUpperCase() || '?';
}

export function TestimonialsSlider({ items, className }: TestimonialsSliderProps) {
  const { t, i18n } = useTranslation('common');
  const isRtl = i18n.dir() === 'rtl';
  const isDark = useAppSelector((s) => s.theme.mode === 'dark');
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef<number | null>(null);
  const count = items.length;

  const go = useCallback(
    (delta: number) => {
      if (count <= 1) return;
      setIndex((i) => (i + delta + count) % count);
    },
    [count]
  );

  useEffect(() => {
    if (count <= 1 || paused) return;
    const id = window.setInterval(() => go(1), 4000);
    return () => window.clearInterval(id);
  }, [count, paused, go]);

  if (count === 0) {
    return (
      <p className="m-0 rounded-2xl border border-dashed border-zinc-300/80 py-12 text-center text-sm text-zinc-500 dark:border-white/15">
        {t('homeTestimonialsEmpty')}
      </p>
    );
  }

  const item = items[index]!;

  return (
    <div
      className={cn('relative', className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <BorderGlow
        edgeSensitivity={30}
        glowColor={isDark ? '205 70 55' : '205 85 45'}
        backgroundColor={isDark ? '#18181b' : '#ffffff'}
        borderRadius={28}
        glowRadius={28}
        glowIntensity={isDark ? 0.55 : 0.7}
        coneSpread={25}
        animated={false}
        colors={
          isDark
            ? ['#025692', '#0388BE', '#38bdf8']
            : ['#025692', '#0388BE', '#F4853C']
        }
        borderColor={isDark ? 'rgb(255 255 255 / 10%)' : 'rgb(228 228 231 / 80%)'}
        className="w-full"
      >
        <div
          className="p-6 sm:p-10"
          onTouchStart={(e) => {
            touchStart.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            const start = touchStart.current;
            const end = e.changedTouches[0]?.clientX;
            if (start == null || end == null) return;
            const diff = end - start;
            if (Math.abs(diff) > 48) go(diff < 0 ? 1 : -1);
            touchStart.current = null;
          }}
        >
          <Quote
            className={cn('mb-4 size-10', isDark ? 'text-white/25' : 'text-brand/25')}
            aria-hidden
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35 }}
            >
              <div className="mb-6 flex flex-wrap items-center gap-4">
                <span
                  className={cn(
                    'grid size-14 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-light text-lg font-black text-white shadow-md ring-4',
                    isDark ? 'ring-white/10' : 'ring-white'
                  )}
                  aria-hidden
                >
                  {avatarInitial(item.studentName)}
                </span>
                <div className="min-w-0">
                  <p
                    className={cn(
                      'm-0 text-lg font-black',
                      isDark ? 'text-white' : 'text-zinc-900'
                    )}
                  >
                    {item.studentName}
                  </p>
                  {item.collegeName ? (
                    <p
                      className={cn(
                        'm-0 mt-0.5 text-sm font-medium',
                        isDark ? 'text-[#38bdf8]' : 'text-brand'
                      )}
                    >
                      {item.collegeName}
                    </p>
                  ) : null}
                </div>
              </div>

              <StarRating value={item.rating} readOnly className="mb-4" />

              <p
                className={cn(
                  'm-0 text-base leading-relaxed sm:text-lg',
                  isDark ? 'text-zinc-300' : 'text-zinc-700'
                )}
              >
                {item.comment}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </BorderGlow>

      {count > 1 ? (
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => go(-1)}
            className="grid size-10 place-items-center rounded-full border border-zinc-200/80 bg-white text-brand shadow-sm transition hover:border-brand/30 hover:bg-brand/5 dark:border-white/10 dark:bg-zinc-900 dark:text-brand-light"
            aria-label={t('homeTestimonialsPrev')}
          >
            {isRtl ? (
              <ChevronRight className="size-5" aria-hidden />
            ) : (
              <ChevronLeft className="size-5" aria-hidden />
            )}
          </button>
          <div className="flex gap-2">
            {items.map((entry, i) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => setIndex(i)}
                className={cn(
                  'h-2 rounded-full transition-all',
                  i === index ? 'w-8 bg-brand dark:bg-brand-light' : 'w-2 bg-zinc-300 dark:bg-zinc-600'
                )}
                aria-label={`${i + 1} / ${count}`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => go(1)}
            className="grid size-10 place-items-center rounded-full border border-zinc-200/80 bg-white text-brand shadow-sm transition hover:border-brand/30 hover:bg-brand/5 dark:border-white/10 dark:bg-zinc-900 dark:text-brand-light"
            aria-label={t('homeTestimonialsNext')}
          >
            {isRtl ? (
              <ChevronLeft className="size-5" aria-hidden />
            ) : (
              <ChevronRight className="size-5" aria-hidden />
            )}
          </button>
        </div>
      ) : null}
    </div>
  );
}
