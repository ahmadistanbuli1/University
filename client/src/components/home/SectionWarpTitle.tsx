import WarpText from '../ui/WarpText.js';
import { useAppSelector } from '../../hooks/redux.js';
import { BRAND } from '../../lib/brand.js';
import { cn } from '../../lib/cn.js';

type SectionWarpTitleProps = {
  text: string;
  className?: string;
};

/** Centered WarpText heading used above homepage sections. */
export function SectionWarpTitle({ text, className }: SectionWarpTitleProps) {
  const isDark = useAppSelector((s) => s.theme.mode === 'dark');

  return (
    <div className={cn('mx-auto mb-6 w-full max-w-3xl sm:mb-8', className)}>
      <WarpText
        text={text}
        color={isDark ? '#f4f4f5' : BRAND.primary}
        warpStrength={0.08}
        warpScale={1.7}
        speed={0.55}
        pointerInfluence={0.42}
        pointerStrength={0.38}
        refraction={0.018}
        ripple
        fontSize="clamp(2.25rem, 5.5vw, 3.75rem)"
        fontWeight={800}
        letterSpacing="-0.04em"
        lineHeight={0.95}
        className="!min-h-0"
        style={{ height: '110px' }}
      />
    </div>
  );
}
