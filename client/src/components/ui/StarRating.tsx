import { Star } from 'lucide-react';
import { cn } from '../../lib/cn.js';

type StarRatingProps = {
  value: number;
  max?: number;
  size?: 'sm' | 'md';
  onChange?: (value: number) => void;
  readOnly?: boolean;
  className?: string;
};

export function StarRating({
  value,
  max = 5,
  size = 'md',
  onChange,
  readOnly,
  className,
}: StarRatingProps) {
  const iconSize = size === 'sm' ? 'size-4' : 'size-5';

  return (
    <div
      className={cn('inline-flex items-center gap-0.5', className)}
      role={readOnly ? 'img' : 'group'}
      aria-label={`${value} / ${max}`}
    >
      {Array.from({ length: max }, (_, i) => {
        const star = i + 1;
        const filled = star <= value;
        return (
          <button
            key={star}
            type="button"
            disabled={readOnly}
            onClick={() => onChange?.(star)}
            className={cn(
              'transition',
              readOnly ? 'cursor-default' : 'cursor-pointer hover:scale-110',
              filled ? 'text-amber-400' : 'text-zinc-300 dark:text-zinc-600'
            )}
            aria-label={readOnly ? undefined : String(star)}
          >
            <Star className={cn(iconSize, filled && 'fill-current')} aria-hidden />
          </button>
        );
      })}
    </div>
  );
}
