export const STAT_CARD_TONE_KEYS = [
  'brand',
  'violet',
  'emerald',
  'amber',
  'rose',
  'sky',
  'orange',
  'teal',
] as const;

export type StatCardTone = (typeof STAT_CARD_TONE_KEYS)[number];

type TonePalette = {
  iconBg: string;
  iconColor: string;
  glow: string;
};

export const STAT_CARD_TONES: Record<StatCardTone, TonePalette> = {
  brand: {
    iconBg: 'bg-gradient-to-br from-brand/25 via-brand/15 to-brand-light/35',
    iconColor: 'text-brand-dark dark:text-brand-light',
    glow: 'bg-brand/10 dark:bg-brand/15',
  },
  violet: {
    iconBg: 'bg-gradient-to-br from-violet-500/30 via-violet-400/20 to-purple-400/35',
    iconColor: 'text-violet-700 dark:text-violet-300',
    glow: 'bg-violet-500/10 dark:bg-violet-400/15',
  },
  emerald: {
    iconBg: 'bg-gradient-to-br from-emerald-500/30 via-emerald-400/20 to-teal-400/35',
    iconColor: 'text-emerald-700 dark:text-emerald-300',
    glow: 'bg-emerald-500/10 dark:bg-emerald-400/15',
  },
  amber: {
    iconBg: 'bg-gradient-to-br from-amber-500/30 via-amber-400/20 to-orange-400/35',
    iconColor: 'text-amber-800 dark:text-amber-300',
    glow: 'bg-amber-500/10 dark:bg-amber-400/15',
  },
  rose: {
    iconBg: 'bg-gradient-to-br from-rose-500/30 via-rose-400/20 to-pink-400/35',
    iconColor: 'text-rose-700 dark:text-rose-300',
    glow: 'bg-rose-500/10 dark:bg-rose-400/15',
  },
  sky: {
    iconBg: 'bg-gradient-to-br from-sky-500/30 via-sky-400/20 to-cyan-400/35',
    iconColor: 'text-sky-700 dark:text-sky-300',
    glow: 'bg-sky-500/10 dark:bg-sky-400/15',
  },
  orange: {
    iconBg: 'bg-gradient-to-br from-orange-500/30 via-orange-400/20 to-brand-secondary/40',
    iconColor: 'text-orange-800 dark:text-orange-300',
    glow: 'bg-orange-500/10 dark:bg-brand-secondary/15',
  },
  teal: {
    iconBg: 'bg-gradient-to-br from-teal-500/30 via-teal-400/20 to-cyan-500/35',
    iconColor: 'text-teal-700 dark:text-teal-300',
    glow: 'bg-teal-500/10 dark:bg-teal-400/15',
  },
};

export function statCardToneAt(index: number): StatCardTone {
  return STAT_CARD_TONE_KEYS[index % STAT_CARD_TONE_KEYS.length]!;
}
