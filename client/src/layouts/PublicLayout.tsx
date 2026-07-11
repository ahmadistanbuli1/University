import { Link, Outlet, useLocation } from 'react-router-dom';
import { FaqChatWidget } from '../components/ai/FaqChatWidget.js';
import { PublicFooter } from '../components/layout/PublicFooter.js';
import { PublicNavbar } from '../components/layout/PublicNavbar.js';
import { cn } from '../lib/cn.js';

const AUTH_PATHS = new Set(['/login', '/forgot-password', '/reset-password']);

export function PublicLayout() {
  const { pathname } = useLocation();
  const isAuthPage = AUTH_PATHS.has(pathname);

  return (
    <div
      className={cn(
        'relative flex min-h-screen flex-col overflow-x-hidden',
        'bg-zinc-50 dark:bg-zinc-950',
        'before:pointer-events-none before:absolute before:inset-0 before:bg-[radial-gradient(ellipse_120%_80%_at_50%_-20%,rgba(2,86,146,0.12),transparent_50%)]',
        'dark:before:bg-[radial-gradient(ellipse_100%_70%_at_80%_0%,rgba(3,136,190,0.15),transparent_55%)]'
      )}
    >
      <PublicNavbar />
      <main
        className={cn(
          'relative z-10 mx-auto flex w-full flex-1 flex-col px-4 sm:px-6',
          isAuthPage ? 'max-w-6xl pb-4 pt-4 sm:pt-6' : 'max-w-6xl pb-10 pt-2 sm:pt-4'
        )}
      >
        {!isAuthPage ? (
          <>
            <div
              className="home-float-orb home-float-orb-blue pointer-events-none absolute -start-16 top-32 -z-0 size-56 rounded-full bg-brand/35 blur-3xl sm:size-72"
              aria-hidden
            />
            <div
              className="home-float-orb home-float-orb-orange pointer-events-none absolute -end-12 top-[28rem] -z-0 size-48 rounded-full bg-brand-secondary/35 blur-3xl sm:size-64"
              aria-hidden
            />
          </>
        ) : null}
        <Outlet />
      </main>
      {isAuthPage ? (
        <footer className="relative z-10 border-t border-zinc-200/50 bg-white/60 py-4 text-center backdrop-blur-sm dark:border-white/5 dark:bg-zinc-950/60">
          <p className="m-0 text-xs text-zinc-500 dark:text-zinc-500">
            © {new Date().getFullYear()} {''}
            <Link to="/" className="font-medium text-zinc-600 no-underline hover:text-brand dark:text-zinc-400 dark:hover:text-brand-light">
              SPU
            </Link>
          </p>
        </footer>
      ) : (
        <PublicFooter />
      )}
      {!isAuthPage ? <FaqChatWidget /> : null}
    </div>
  );
}
