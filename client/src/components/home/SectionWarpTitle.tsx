import { TextAnimate } from '../ui/text-animate.js';
import { cn } from '../../lib/cn.js';

type SectionWarpTitleProps = {
  text: string;
  className?: string;
};

/** Centered animated heading used above homepage sections. */
export function SectionWarpTitle({ text, className }: SectionWarpTitleProps) {
  return (
    <div className={cn('mx-auto mb-6 w-full max-w-3xl text-center sm:mb-8', className)}>
      <TextAnimate
        as="h2"
        by="word"
        animation="blurInUp"
        startOnView
        once
        duration={0.45}
        delay={0.05}
        className={cn(
          'm-0 text-center text-[clamp(1.85rem,4.5vw,3rem)] font-extrabold leading-tight tracking-tight',
          'text-zinc-900 dark:text-white'
        )}
      >
        {text}
      </TextAnimate>
    </div>
  );
}
