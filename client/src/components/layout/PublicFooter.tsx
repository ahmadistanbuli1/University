import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, MapPin, Phone } from 'lucide-react';
import spuLogo from '../../images/spu.png';
import { cn } from '../../lib/cn.js';

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
    </svg>
  );
}

const SOCIAL = [
  {
    icon: FacebookIcon,
    labelKey: 'footerFacebook' as const,
    href: 'https://www.facebook.com/spu2019sy',
  },
  {
    icon: InstagramIcon,
    labelKey: 'footerInstagram' as const,
    href: 'https://www.instagram.com/spu2019sy?igsh=dnBudm5rMnd2NzY5',
  },
] as const;

export function PublicFooter() {
  const { t } = useTranslation('common');
  const year = new Date().getFullYear();

  return (
    <footer className="relative z-10 mt-8 border-t border-zinc-200/60 bg-gradient-to-b from-white to-zinc-50 dark:border-white/5 dark:from-zinc-950 dark:to-zinc-900">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <div className="mb-4 flex items-center gap-3">
              <img src={spuLogo} alt="" className="size-12 rounded-xl bg-white object-contain p-1 shadow-sm" />
              <div>
                <p className="m-0 text-lg font-black text-zinc-900 dark:text-white">{t('brandFull')}</p>
                <p className="m-0 text-xs font-semibold uppercase tracking-wider text-brand dark:text-brand-light">
                  {t('brandShort')}
                </p>
              </div>
            </div>
            <p className="m-0 max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {t('footerAbout')}
            </p>
            <div className="mt-5 flex items-center gap-3">
              {SOCIAL.map(({ icon: Icon, labelKey, href }) => (
                <a
                  key={labelKey}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t(labelKey)}
                  title={t(labelKey)}
                  className={cn(
                    'grid size-11 place-items-center rounded-2xl border border-zinc-200/80 bg-white text-zinc-600 shadow-sm transition',
                    'hover:-translate-y-0.5 hover:border-brand/30 hover:bg-brand/5 hover:text-brand hover:shadow-md',
                    'dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-brand/40 dark:hover:bg-brand/15 dark:hover:text-brand-light'
                  )}
                >
                  <Icon className="size-5" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="m-0 mb-4 text-sm font-black uppercase tracking-wide text-zinc-900 dark:text-white">
              {t('footerLinksTitle')}
            </h3>
            <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
              <li>
                <Link to="/news" className="font-medium text-zinc-600 no-underline hover:text-brand dark:text-zinc-400 dark:hover:text-brand-light">
                  {t('navNews')}
                </Link>
              </li>
              <li>
                <Link to="/library" className="font-medium text-zinc-600 no-underline hover:text-brand dark:text-zinc-400 dark:hover:text-brand-light">
                  {t('navLibrary')}
                </Link>
              </li>
              <li>
                <Link to="/login" className="font-medium text-zinc-600 no-underline hover:text-brand dark:text-zinc-400 dark:hover:text-brand-light">
                  {t('navLogin')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="m-0 mb-4 text-sm font-black uppercase tracking-wide text-zinc-900 dark:text-white">
              {t('footerContactTitle')}
            </h3>
            <ul className="m-0 flex list-none flex-col gap-3 p-0 text-sm text-zinc-600 dark:text-zinc-400">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0 text-brand dark:text-brand-light" aria-hidden />
                <span>{t('footerAddress')}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="size-4 shrink-0 text-brand dark:text-brand-light" aria-hidden />
                <span dir="ltr">{t('footerPhone')}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="size-4 shrink-0 text-brand dark:text-brand-light" aria-hidden />
                <span dir="ltr">{t('footerEmail')}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-zinc-200/60 pt-6 text-center sm:flex-row sm:text-start dark:border-white/10">
          <p className="m-0 text-xs text-zinc-500 dark:text-zinc-500">
            © {year} {t('brandFull')} — {t('footerRights')}
          </p>
          <p className="m-0 text-xs font-medium text-zinc-400">{t('footerTagline')}</p>
        </div>
      </div>
    </footer>
  );
}
