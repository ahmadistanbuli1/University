import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn.js';

const FAQ_ITEMS = [
  { q: 'homeFaq1Q', a: 'homeFaq1A' },
  { q: 'homeFaq2Q', a: 'homeFaq2A' },
  { q: 'homeFaq3Q', a: 'homeFaq3A' },
  { q: 'homeFaq4Q', a: 'homeFaq4A' },
  { q: 'homeFaq5Q', a: 'homeFaq5A' },
  { q: 'homeFaq6Q', a: 'homeFaq6A' },
] as const;

export function HomeFaqSection() {
  const { t } = useTranslation('common');

  return (
    <section className="relative overflow-hidden rounded-3xl border border-zinc-200/80 bg-white p-6 sm:p-10 dark:border-white/10 dark:bg-zinc-900/80">
      <div className="pointer-events-none absolute -end-24 -top-24 size-64 rounded-full bg-brand/10 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-20 -start-16 size-56 rounded-full bg-brand-secondary/10 blur-3xl" aria-hidden />

      <div className="relative mb-8">
        <p className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-brand dark:text-brand-light">
          <HelpCircle className="size-4" aria-hidden />
          {t('homeFaqBadge')}
        </p>
        <h2 className="m-0 text-2xl font-black text-zinc-900 sm:text-3xl dark:text-white">
          {t('homeFaqTitle')}
        </h2>
        <p className="m-0 mt-2 max-w-xl text-sm text-zinc-600 sm:text-base dark:text-zinc-300">
          {t('homeFaqLead')}
        </p>
      </div>

      <div className="relative space-y-3">
        {FAQ_ITEMS.map(({ q, a }) => (
          <Disclosure key={q} as="div">
            {({ open }) => (
              <div
                className={cn(
                  'overflow-hidden rounded-2xl border transition',
                  open
                    ? 'border-brand/30 bg-brand/[0.04] shadow-md dark:border-brand-light/25 dark:bg-brand/10'
                    : 'border-zinc-200/80 bg-zinc-50/50 dark:border-white/10 dark:bg-white/[0.03]'
                )}
              >
                <DisclosureButton className="flex w-full items-center justify-between gap-4 px-5 py-4 text-start">
                  <span className="text-sm font-bold text-zinc-900 sm:text-base dark:text-white">
                    {t(q)}
                  </span>
                  <ChevronDown
                    className={cn(
                      'size-5 shrink-0 text-brand transition dark:text-brand-light',
                      open && 'rotate-180'
                    )}
                    aria-hidden
                  />
                </DisclosureButton>
                <DisclosurePanel className="border-t border-zinc-200/60 px-5 py-4 text-sm leading-relaxed text-zinc-600 dark:border-white/10 dark:text-zinc-300">
                  {t(a)}
                </DisclosurePanel>
              </div>
            )}
          </Disclosure>
        ))}
      </div>
    </section>
  );
}
