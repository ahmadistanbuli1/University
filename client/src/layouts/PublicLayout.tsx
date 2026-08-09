import { Link, Outlet, useLocation } from 'react-router-dom';
import { FaqChatWidget } from '../components/ai/FaqChatWidget.js';
import { PublicFooter } from '../components/layout/PublicFooter.js';
import { PublicNavbar } from '../components/layout/PublicNavbar.js';
import { cn } from '../lib/cn.js';

const AUTH_PATHS = new Set(['/login', '/forgot-password', '/reset-password']);

export function PublicLayout() {
  const { pathname } = useLocation();
  const isAuthPage = AUTH_PATHS.has(pathname);
  const isHomePage = pathname === '/';

  return (
    <div
      className={cn(
        'relative flex min-h-screen flex-col overflow-x-hidden',
        'before:pointer-events-none before:absolute before:inset-0',
        isAuthPage
          ? cn(
              'bg-[#f7fbfe] dark:bg-zinc-950',
              'before:bg-[radial-gradient(ellipse_120%_80%_at_50%_-20%,rgba(2,86,146,0.07),transparent_55%)]',
              'dark:before:bg-none'
            )
          : isHomePage
            ? cn('bg-zinc-50 dark:bg-zinc-950', 'before:bg-none')
            : cn(
                'bg-zinc-50 dark:bg-zinc-950',
                'before:bg-[radial-gradient(ellipse_120%_80%_at_50%_-20%,rgba(2,86,146,0.12),transparent_50%)]',
                'dark:before:bg-none'
              )
      )}
    >
      {!isAuthPage && !isHomePage ? (
        <div
          className="pointer-events-none absolute inset-0 z-0 overflow-x-hidden"
          aria-hidden
        >
          <div className="home-float-orb home-float-orb-blue absolute start-[-4rem] top-32 size-56 rounded-full bg-brand/35 blur-3xl sm:start-[-6rem] sm:size-72 lg:size-96" />
          <div className="home-float-orb home-float-orb-orange absolute end-[-3rem] top-[28rem] size-48 rounded-full bg-brand-secondary/35 blur-3xl sm:end-[-5rem] sm:size-64 lg:size-80" />
        </div>
      ) : null}
      <PublicNavbar />
      <main
        className={cn(
          'relative z-10 mx-auto flex w-full flex-1 flex-col',
          isAuthPage
            ? 'max-w-6xl px-4 pb-4 pt-4 sm:px-6 sm:pt-6'
            : isHomePage
              ? 'max-w-none pb-10 pt-0'
              : 'max-w-6xl px-4 pb-10 pt-2 sm:px-6 sm:pt-4'
        )}
      >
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
        <div className="relative z-10">
          <PublicFooter />
        </div>
      )}
      {!isAuthPage ? <FaqChatWidget /> : null}
    </div>
  );
}
