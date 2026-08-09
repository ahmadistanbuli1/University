import { useTranslation } from 'react-i18next';
import { Button } from './Button.js';
import { Languages } from 'lucide-react';

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation('common');
  const lng = i18n.resolvedLanguage ?? i18n.language;

  return (
    <div
      className="inline-flex shrink-0 items-center gap-0.5 rounded-2xl border border-zinc-200/80 bg-zinc-50/90 p-0.5 shadow-sm dark:border-white/10 dark:bg-white/5 sm:gap-1.5"
      role="group"
      aria-label={t('languageLabel')}
    >
      <span className="hidden ps-2 sm:grid" aria-hidden>
        <Languages className="size-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.85} />
      </span>
      <Button
        type="button"
        variant={lng.startsWith('ar') ? 'secondary' : 'ghost'}
        size="sm"
        className="rounded-xl !px-2 !py-1.5 !text-xs sm:!px-3"
        onClick={() => void i18n.changeLanguage('ar')}
        aria-label="العربية"
      >
        <span className="sm:hidden">ع</span>
        <span className="hidden sm:inline">العربية</span>
      </Button>
      <Button
        type="button"
        variant={lng.startsWith('en') ? 'secondary' : 'ghost'}
        size="sm"
        className="rounded-xl !px-2 !py-1.5 !text-xs sm:!px-3"
        onClick={() => void i18n.changeLanguage('en')}
        aria-label="English"
      >
        <span className="sm:hidden">EN</span>
        <span className="hidden sm:inline">English</span>
      </Button>
    </div>
  );
}
