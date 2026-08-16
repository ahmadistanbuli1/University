import {
  ArrowRight,
  Award,
  BookOpen,
  GraduationCap,
  Globe,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useNewsListQuery, useTestimonialsQuery } from '../api/hooks.js';
import { HomeFaqSection } from '../components/home/HomeFaqSection.js';
import { SectionWarpTitle } from '../components/home/SectionWarpTitle.js';
import { TestimonialsSlider } from '../components/home/TestimonialsSlider.js';
import {
  RevealHero,
  RevealHeroItem,
  RevealOnScroll,
  RevealStagger,
  RevealStaggerItem,
} from '../components/motion/Reveal.js';
import { NewsFeedCard } from '../components/news/NewsFeedCard.js';
import { Button } from '../components/ui/Button.js';
import type { NewsCardItem } from '../components/ui/NewsCard.js';
import SoftAurora from '../components/ui/SoftAurora.js';
import { NewsCardSkeleton } from '../components/ui/Skeleton.js';
import Strands from '../components/ui/Strands.js';
import { useAppSelector } from '../hooks/redux.js';
import spuCampus from '../images/spu.jpg';
import { BRAND } from '../lib/brand.js';
import { cn } from '../lib/cn.js';

const heroOrbits = [
  { Icon: GraduationCap, className: '-start-3 top-8', delay: '0s' },
  { Icon: BookOpen, className: 'end-0 top-4', delay: '0.5s' },
  { Icon: Award, className: '-bottom-2 start-6', delay: '1s' },
  { Icon: Globe, className: 'bottom-6 -end-2', delay: '1.5s' },
] as const;

export function HomePage() {
  const { t } = useTranslation('common');
  const isDark = useAppSelector((s) => s.theme.mode === 'dark');
  const { data: newsData, isLoading: newsLoading } = useNewsListQuery(1);
  const { data: testimonialsData } = useTestimonialsQuery();
  const previewItems = (newsData?.items ?? []).slice(0, 2) as NewsCardItem[];

  const stats = [
    { value: '7+', label: t('homeStatColleges') },
    { value: '24/7', label: t('homeStatAccess') },
    { value: '100%', label: t('homeStatDigital') },
  ] as const;

  const pillars = [
    { icon: TrendingUp, title: t('homePillar1Title'), desc: t('homePillar1Desc') },
    { icon: BookOpen, title: t('homePillar2Title'), desc: t('homePillar2Desc') },
    { icon: GraduationCap, title: t('homePillar3Title'), desc: t('homePillar3Desc') },
  ] as const;

  return (
    <div className="relative flex flex-col">
      {/* Hero — full-bleed SoftAurora, no frame */}
      <section
        className={cn(
          'relative flex min-h-[calc(100svh-var(--public-nav-offset))] w-full flex-col justify-center overflow-hidden',
          isDark ? 'bg-zinc-950' : 'bg-[#f4f9fc]'
        )}
      >
        <div className="pointer-events-none absolute inset-0 z-0" aria-hidden>
          <SoftAurora
            speed={0.6}
            scale={1.5}
            brightness={isDark ? 1.15 : 0.85}
            color1={isDark ? '#e8f4fc' : BRAND.primaryLight}
            color2={isDark ? BRAND.primaryLight : BRAND.primary}
            noiseFrequency={2.5}
            noiseAmplitude={1.0}
            bandHeight={0.5}
            bandSpread={1.0}
            octaveDecay={0.1}
            layerOffset={0}
            colorSpeed={1.0}
            enableMouseInteraction
            mouseInfluence={0.25}
          />
        </div>

        <div
          className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center justify-items-center gap-10 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-2 lg:justify-items-stretch lg:gap-12"
          dir="ltr"
        >
          <RevealHero className="flex w-full max-w-xl flex-col items-center text-center lg:max-w-none lg:items-start lg:text-start">
            <RevealHeroItem>
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-white/80 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-brand backdrop-blur-sm dark:border-brand/30 dark:bg-zinc-900/70 dark:text-brand-light">
                <Sparkles className="size-3.5" aria-hidden />
                {t('brandTagline')}
              </p>
            </RevealHeroItem>
            <RevealHeroItem>
              <h1 className="text-3xl font-black leading-[1.15] tracking-tight text-zinc-900 sm:text-5xl dark:text-white">
                <span className="bg-gradient-to-br from-brand via-brand-light to-brand-secondary bg-clip-text text-transparent">
                  {t('homeHeroTitle')}
                </span>
              </h1>
            </RevealHeroItem>
            <RevealHeroItem>
              <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-zinc-600 sm:text-lg lg:mx-0 dark:text-zinc-300">
                {t('homeHeroSubtitle')}
              </p>
            </RevealHeroItem>
            <RevealHeroItem>
              <div className="mt-8 flex flex-wrap justify-center gap-3 lg:justify-start">
                <Link to="/login" className="no-underline">
                  <Button type="button" size="lg" className="shadow-lg shadow-brand/20">
                    {t('homeCtaLogin')}
                    <ArrowRight className="size-4" aria-hidden />
                  </Button>
                </Link>
              </div>
            </RevealHeroItem>
            <RevealHeroItem>
              <div className="mx-auto mt-10 grid w-full max-w-md grid-cols-3 gap-3 lg:mx-0">
                {stats.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-xl border border-zinc-200/70 bg-white/75 px-2 py-3 text-center backdrop-blur-sm dark:border-white/10 dark:bg-zinc-900/60"
                  >
                    <p className="m-0 text-lg font-black text-brand sm:text-xl dark:text-brand-light">
                      {s.value}
                    </p>
                    <p className="m-0 mt-0.5 text-[10px] font-semibold uppercase tracking-wide text-zinc-500 sm:text-xs dark:text-zinc-400">
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>
            </RevealHeroItem>
          </RevealHero>

          <RevealHero className="relative mx-auto flex w-full max-w-sm justify-center lg:max-w-none">
            <RevealHeroItem className="relative w-full max-w-[320px] sm:max-w-[360px]">
              <div
                className="absolute inset-0 m-auto size-[88%] rounded-full bg-gradient-to-br from-brand/20 to-brand-secondary/25 blur-2xl"
                aria-hidden
              />
              <div className="relative mx-auto aspect-square w-full max-w-[320px]">
                {heroOrbits.map(({ Icon, className, delay }) => (
                  <span
                    key={className}
                    className={cn(
                      'home-orbit-icon absolute grid size-11 place-items-center rounded-2xl border border-white/80 bg-white text-brand shadow-lg',
                      'dark:border-white/10 dark:bg-zinc-900 dark:text-brand-light',
                      className
                    )}
                    style={{ animationDelay: delay }}
                    aria-hidden
                  >
                    <Icon className="size-5" strokeWidth={1.75} />
                  </span>
                ))}
                <div className="relative grid size-full place-items-center rounded-full border-[6px] border-white bg-white p-2 shadow-2xl shadow-brand/20 dark:border-zinc-800 dark:bg-zinc-900">
                  <div className="size-full overflow-hidden rounded-full ring-4 ring-brand/15">
                    <img
                      src={spuCampus}
                      alt={t('homeHeroImageAlt')}
                      className="size-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </RevealHeroItem>
          </RevealHero>
        </div>
      </section>

      <div className="mx-auto mt-16 flex w-full max-w-6xl flex-col gap-16 px-4 pb-4 sm:mt-20 sm:gap-20 sm:px-6">
        {/* About */}
        <RevealOnScroll>
          <section>
            <SectionWarpTitle text={t('homeAboutTitle')} />
            <div className="relative overflow-hidden rounded-3xl border border-zinc-200/80 bg-gradient-to-br from-zinc-50 via-white to-brand/[0.05] dark:border-white/10 dark:from-zinc-950 dark:via-zinc-900 dark:to-brand/10">
              <div className="grid lg:grid-cols-2 lg:items-stretch">
                {/* Text + pillars */}
                <div className="flex flex-col gap-8 p-6 sm:p-8 lg:p-10">
                  <div>
                    <p className="mb-2 text-xs font-bold uppercase tracking-widest text-brand-secondary">
                      {t('homeAboutBadge')}
                    </p>
                    <p className="m-0 text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-300">
                      {t('homeAboutBody')}
                    </p>
                    <p className="m-0 mt-3 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                      {t('homeAboutBody2')}
                    </p>
                  </div>

                  <RevealStagger className="grid gap-3 sm:grid-cols-3" stagger={0.08}>
                    {pillars.map((p) => {
                      const Icon = p.icon;
                      return (
                        <RevealStaggerItem key={p.title}>
                          <div className="h-full rounded-2xl border border-zinc-200/80 bg-white/90 p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-brand/25 hover:shadow-md dark:border-white/10 dark:bg-zinc-900/80 sm:p-5">
                            <div className="mb-3 inline-flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-brand-light text-white shadow">
                              <Icon className="size-5" strokeWidth={1.75} aria-hidden />
                            </div>
                            <p className="m-0 text-sm font-bold text-zinc-900 dark:text-white">{p.title}</p>
                            <p className="m-0 mt-1.5 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                              {p.desc}
                            </p>
                          </div>
                        </RevealStaggerItem>
                      );
                    })}
                  </RevealStagger>
                </div>

                {/* SPU + Strands */}
                <div
                  className={cn(
                    'relative isolate flex min-h-[280px] items-center justify-center overflow-hidden',
                    'border-t border-zinc-200/70 lg:border-t-0 lg:border-s dark:border-white/10',
                    isDark ? 'bg-zinc-950' : 'bg-[#f4f9fc]'
                  )}
                >
                  <div className="pointer-events-none absolute inset-0 z-0" aria-hidden>
                    <Strands
                      colors={[BRAND.secondary, BRAND.primary, BRAND.primaryLight]}
                      count={3}
                      speed={0.5}
                      amplitude={1}
                      waviness={1}
                      thickness={0.7}
                      glow={2.6}
                      taper={3}
                      spread={1}
                      intensity={0.6}
                      saturation={1.5}
                      opacity={1}
                      scale={1.5}
                      glass={false}
                      refraction={1}
                      dispersion={1}
                      glassSize={1}
                    />
                  </div>
                  <p
                    className={cn(
                      'relative z-10 m-0 select-none text-[clamp(5.5rem,18vw,9rem)] font-black leading-none tracking-[0.08em]',
                      'bg-gradient-to-br from-brand via-brand-light to-brand-secondary bg-clip-text text-transparent',
                      'drop-shadow-sm'
                    )}
                    aria-hidden
                  >
                    SPU
                  </p>
                  <span className="sr-only">SPU</span>
                </div>
              </div>
            </div>
          </section>
        </RevealOnScroll>

        {/* News */}
        <RevealOnScroll delay={0.05}>
          <section>
            <SectionWarpTitle text={t('homeLatestNews')} />
            <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 sm:p-8 dark:border-white/10 dark:bg-zinc-900/80">
              <div className="mb-6 flex flex-wrap items-center justify-end gap-3">
                <Link
                  to="/news"
                  className="inline-flex items-center gap-1 text-sm font-bold text-brand no-underline hover:text-brand-dark dark:text-brand-light"
                >
                  {t('homeViewAllNews')}
                  <ArrowRight className="size-4 rtl:rotate-180" aria-hidden />
                </Link>
              </div>
              {newsLoading ? (
                <div className="space-y-4">
                  <NewsCardSkeleton />
                  <NewsCardSkeleton />
                </div>
              ) : previewItems.length === 0 ? (
                <p className="m-0 rounded-xl border border-dashed border-zinc-300/80 py-10 text-center text-sm text-zinc-500 dark:border-white/15">
                  {t('homeNewsEmpty')}
                </p>
              ) : (
                <div className="grid gap-6 sm:grid-cols-2">
                  {previewItems.map((item) => (
                    <NewsFeedCard key={item.id} item={item} />
                  ))}
                </div>
              )}
            </div>
          </section>
        </RevealOnScroll>

        {/* Testimonials */}
        <RevealOnScroll delay={0.06}>
          <section>
            <SectionWarpTitle text={t('homeTestimonialsTitle')} />
            <p className="mx-auto mb-6 max-w-lg text-center text-sm text-zinc-500 dark:text-zinc-400">
              {t('homeTestimonialsLead')}
            </p>
            <TestimonialsSlider items={testimonialsData?.items ?? []} />
          </section>
        </RevealOnScroll>

        {/* FAQ */}
        <RevealOnScroll delay={0.08}>
          <HomeFaqSection />
        </RevealOnScroll>
      </div>
    </div>
  );
}
