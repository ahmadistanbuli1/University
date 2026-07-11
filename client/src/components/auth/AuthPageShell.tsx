import type { LucideIcon } from 'lucide-react';
import { Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import spuLogo from '../../images/spu.png';
import { cn } from '../../lib/cn.js';

type AuthPageShellProps = {
  title: string;
  subtitle: string;
  icon?: LucideIcon;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthPageShell({ title, subtitle, icon: Icon, children, footer }: AuthPageShellProps) {
  const { t } = useTranslation('common');

  const highlights = [
    t('authHighlightGrades'),
    t('authHighlightLibrary'),
    t('authHighlightNews'),
  ];

  return (
    <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center py-6 sm:py-10 lg:py-12">
      <div
        className={cn(
          'overflow-hidden rounded-3xl border border-zinc-200/80 bg-white shadow-xl shadow-brand/5',
          'dark:border-white/10 dark:bg-zinc-900/90 dark:shadow-black/30',
          'lg:grid lg:min-h-[32rem] lg:grid-cols-[1fr_1.05fr]'
        )}
      >
        {/* Brand panel */}
        <div
          className={cn(
            'relative hidden flex-col justify-between overflow-hidden p-8 text-white lg:flex xl:p-10',
            'bg-gradient-to-br from-brand via-brand-light to-brand-secondary'
          )}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, rgb(255 255 255 / 0.35) 1px, transparent 0)',
              backgroundSize: '20px 20px',
            }}
            aria-hidden
          />
          <div className="relative">
            <img
              src={spuLogo}
              alt=""
              className="mb-6 size-16 rounded-2xl bg-white/95 object-contain p-2 shadow-lg"
            />
            <p className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-white/80">
              <Sparkles className="size-3.5" aria-hidden />
              {t('brandTagline')}
            </p>
            <h2 className="m-0 text-2xl font-black leading-tight xl:text-3xl">{t('authPanelTitle')}</h2>
            <p className="m-0 mt-3 max-w-sm text-sm leading-relaxed text-white/85">{t('authPanelLead')}</p>
          </div>
          <ul className="relative m-0 list-none space-y-3 p-0 text-sm text-white/90">
            {highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-white" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Form panel */}
        <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10 xl:p-12">
          <div className="mb-8 lg:mb-10">
            {Icon ? (
              <span className="mb-4 inline-flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand dark:bg-brand/20 dark:text-brand-light lg:hidden">
                <Icon className="size-6" strokeWidth={1.75} aria-hidden />
              </span>
            ) : null}
            <h1 className="m-0 text-2xl font-black tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
              {title}
            </h1>
            <p className="m-0 mt-2 text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
              {subtitle}
            </p>
          </div>

          <div className="flex flex-1 flex-col">{children}</div>

          {footer ? <div className="mt-8 border-t border-zinc-200/80 pt-6 dark:border-white/10">{footer}</div> : null}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-zinc-500 lg:hidden dark:text-zinc-400">
        <Link to="/" className="font-semibold text-brand no-underline hover:underline dark:text-brand-light">
          {t('navHome')}
        </Link>
      </p>
    </section>
  );
}
