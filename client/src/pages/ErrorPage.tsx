import { ArrowLeft, ArrowRight, Home } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/ui/Button.js';
import { useAppSelector } from '../hooks/redux.js';
import { defaultRouteForRole } from '../lib/defaultRouteForRole.js';
import { cn } from '../lib/cn.js';

const KNOWN_CODES = new Set([400, 401, 403, 404, 500]);

export type ErrorPageProps = {
  /** When set, used instead of the route param (e.g. RoleRoute). */
  code?: number;
  className?: string;
};

function resolveCode(raw: string | number | undefined): number {
  const n = typeof raw === 'number' ? raw : Number(raw);
  if (!Number.isFinite(n) || n < 400 || n > 599) return 404;
  return Math.floor(n);
}

function messageKey(code: number): '400' | '401' | '403' | '404' | '500' | 'default' {
  if (KNOWN_CODES.has(code)) {
    return String(code) as '400' | '401' | '403' | '404' | '500';
  }
  return 'default';
}

export function ErrorPage({ code: codeProp, className }: ErrorPageProps) {
  const { t, i18n } = useTranslation('common');
  const params = useParams<{ code?: string }>();
  const navigate = useNavigate();
  const user = useAppSelector((s) => s.auth.user);
  const isRtl = i18n.language.startsWith('ar');

  const code = useMemo(
    () => resolveCode(codeProp ?? params.code),
    [codeProp, params.code]
  );
  const key = messageKey(code);
  const title = t(`errors.${key}.title`);
  const description = t(`errors.${key}.description`);

  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }
    navigate(user ? defaultRouteForRole(user.role) : '/', { replace: true });
  };

  const handleHome = () => {
    navigate(user ? defaultRouteForRole(user.role) : '/', { replace: true });
  };

  return (
    <div
      className={cn(
        'flex min-h-[100dvh] w-full flex-col items-center justify-center bg-zinc-50 px-4 py-10 text-center dark:bg-zinc-950',
        className
      )}
      role="alert"
      aria-live="polite"
    >
      <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-5 sm:max-w-xl sm:gap-6">
        <p className="m-0 text-xs font-semibold tracking-[0.2em] text-brand uppercase sm:text-sm dark:text-brand-light">
          {t('errors.codeLabel', { code })}
        </p>
        <p
          className="m-0 text-6xl font-bold leading-none tabular-nums text-zinc-900 sm:text-7xl md:text-8xl dark:text-white"
          aria-hidden
        >
          {code}
        </p>
        <h1 className="m-0 text-xl font-bold text-zinc-900 sm:text-2xl md:text-3xl dark:text-white">
          {title}
        </h1>
        <p className="m-0 max-w-md text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-400">
          {description}
        </p>
        <div className="mt-2 flex w-full max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            className="w-full sm:w-auto"
            onClick={handleBack}
          >
            <BackIcon className="h-4 w-4 shrink-0" aria-hidden />
            {t('errors.back')}
          </Button>
          <Button type="button" size="lg" className="w-full sm:w-auto" onClick={handleHome}>
            <Home className="h-4 w-4 shrink-0" aria-hidden />
            {user ? t('errors.dashboard') : t('errors.home')}
          </Button>
        </div>
      </div>
    </div>
  );
}
