import {
  ArrowRight,
  Award,
  BookOpen,
  GraduationCap,
  Globe,
  Newspaper,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useNewsListQuery, useTestimonialsQuery } from '../api/hooks.js';
import { HomeFaqSection } from '../components/home/HomeFaqSection.js';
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
import { NewsCardSkeleton } from '../components/ui/Skeleton.js';
import spuCampus from '../images/spu.jpg';
import { cn } from '../lib/cn.js';

const heroOrbits = [
  { Icon: GraduationCap, className: '-start-3 top-8', delay: '0s' },
  { Icon: BookOpen, className: 'end-0 top-4', delay: '0.5s' },
  { Icon: Award, className: '-bottom-2 start-6', delay: '1s' },
  { Icon: Globe, className: 'bottom-6 -end-2', delay: '1.5s' },
] as const;

export function HomePage() {
  const { t } = useTranslation('common');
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
    <div className="relative flex flex-col gap-16 pb-4 sm:gap-20">
      {/* Hero */}
      <section
        className={cn(
          'relative overflow-hidden rounded-3xl border border-zinc-200/70',
          'bg-gradient-to-br from-white via-brand/[0.04] to-zinc-50/90 px-5 py-10 sm:px-10 sm:py-14',
          'dark:border-white/10 dark:from-zinc-900 dark:via-brand/10 dark:to-zinc-950'
        )}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-25 dark:opacity-15"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgb(2 86 146 / 0.1) 1px, transparent 0)',
            backgroundSize: '22px 22px',
          }}
          aria-hidden
        />

        <div className="relative grid items-center gap-10 lg:grid-cols-2 lg:gap-12" dir="ltr">
          <RevealHero className="text-start">
            <RevealHeroItem>
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand/20 bg-white/90 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-brand dark:border-brand/30 dark:bg-zinc-900/80 dark:text-brand-light">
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
              <p className="mt-5 max-w-lg text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-300">
                {t('homeHeroSubtitle')}
              </p>
            </RevealHeroItem>
            <RevealHeroItem>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/login" className="no-underline">
                  <Button type="button" size="lg" className="shadow-lg shadow-brand/20">
                    {t('homeCtaLogin')}
                    <ArrowRight className="size-4" aria-hidden />
                  </Button>
                </Link>
              </div>
            </RevealHeroItem>
            <RevealHeroItem>
              <div className="mt-10 grid max-w-md grid-cols-3 gap-3">
                {stats.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-xl border border-zinc-200/70 bg-white/80 px-2 py-3 backdrop-blur-sm dark:border-white/10 dark:bg-zinc-900/50"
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

      {/* About */}
      <RevealOnScroll>
        <section className="relative overflow-hidden rounded-3xl border border-zinc-200/80 bg-gradient-to-br from-zinc-50 via-white to-brand/[0.05] p-6 sm:p-10 dark:border-white/10 dark:from-zinc-950 dark:via-zinc-900 dark:to-brand/10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-5">
              <p className="mb-2 text-xs font-bold uppercase tracking-widest text-brand-secondary">
                {t('homeAboutBadge')}
              </p>
              <h2 className="m-0 text-2xl font-black text-zinc-900 sm:text-3xl dark:text-white">
                {t('homeAboutTitle')}
              </h2>
              <p className="m-0 mt-4 text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-300">
                {t('homeAboutBody')}
              </p>
              <p className="m-0 mt-3 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                {t('homeAboutBody2')}
              </p>
            </div>
            <RevealStagger className="grid gap-4 sm:grid-cols-3 lg:col-span-7" stagger={0.08}>
              {pillars.map((p) => {
                const Icon = p.icon;
                return (
                  <RevealStaggerItem key={p.title}>
                    <div className="h-full rounded-2xl border border-zinc-200/80 bg-white/90 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand/25 hover:shadow-md dark:border-white/10 dark:bg-zinc-900/80">
                      <div className="mb-3 inline-flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-brand-light text-white shadow">
                        <Icon className="size-5" strokeWidth={1.75} aria-hidden />
                      </div>
                      <p className="m-0 font-bold text-zinc-900 dark:text-white">{p.title}</p>
                      <p className="m-0 mt-2 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                        {p.desc}
                      </p>
                    </div>
                  </RevealStaggerItem>
                );
              })}
            </RevealStagger>
          </div>
        </section>
      </RevealOnScroll>

      {/* News — unchanged structure */}
      <RevealOnScroll delay={0.05}>
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 sm:p-8 dark:border-white/10 dark:bg-zinc-900/80">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div className="flex items-center gap-2">
              <Newspaper className="size-6 text-brand dark:text-brand-light" aria-hidden />
              <h2 className="m-0 text-xl font-black text-zinc-900 sm:text-2xl dark:text-white">
                {t('homeLatestNews')}
              </h2>
            </div>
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
      </RevealOnScroll>

      {/* Testimonials */}
      <RevealOnScroll delay={0.06}>
        <section>
          <div className="mb-6 text-center">
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-brand-secondary">
              {t('homeTestimonialsBadge')}
            </p>
            <h2 className="m-0 text-2xl font-black text-zinc-900 sm:text-3xl dark:text-white">
              {t('homeTestimonialsTitle')}
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm text-zinc-500 dark:text-zinc-400">
              {t('homeTestimonialsLead')}
            </p>
          </div>
          <TestimonialsSlider items={testimonialsData?.items ?? []} />
        </section>
      </RevealOnScroll>

      {/* FAQ */}
      <RevealOnScroll delay={0.08}>
        <HomeFaqSection />
      </RevealOnScroll>
    </div>
  );
}
