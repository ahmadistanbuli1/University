import { Calendar, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Card } from './Card.js';
import { NewsCover } from './NewsCover.js';
import { newsCategoryLabel, newsScopeBadge } from '../../lib/news-categories.js';
import { cn } from '../../lib/cn.js';
import type { NewsCardItem } from './NewsCard.js';

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}

type NewsTimelineProps = {
  items: NewsCardItem[];
  className?: string;
  /** Base path for detail links, e.g. `/student/news` → `/student/news/:id`. */
  detailBasePath?: string;
};

export function NewsTimeline({ items, className, detailBasePath = '/news' }: NewsTimelineProps) {
  const { t } = useTranslation('nav');
  const detailPath = (id: string) => `${detailBasePath}/${id}`;
  return (
    <ol className={cn('relative m-0 list-none space-y-0 p-0', className)}>
      {items.map((item, index) => {
        const excerpt = item.summary ?? item.content?.slice(0, 220) ?? '';
        return (
          <li key={item.id} className="relative pb-10 ps-8 sm:ps-10 last:pb-0">
            {index < items.length - 1 ? (
              <span
                className="absolute start-[0.6875rem] top-4 bottom-0 w-0.5 bg-gradient-to-b from-brand-light/80 to-brand/20 dark:from-brand-light/60 dark:to-transparent"
                aria-hidden
              />
            ) : null}
            <span
              className="absolute start-0 top-1.5 grid size-6 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-light text-[10px] font-black text-white shadow-md ring-4 ring-white dark:ring-zinc-900"
              aria-hidden
            >
              {index + 1}
            </span>
            <Card className="overflow-hidden border-zinc-200/90 p-0 transition duration-300 hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-lg hover:shadow-brand/10 dark:border-white/10">
              <Link to={detailPath(item.id)} className="block">
                {item.imageUrl ? (
                  <NewsCover imageUrl={item.imageUrl} alt={item.title} heightClass="h-52 sm:h-56" />
                ) : (
                  <div
                    className="h-1 w-full bg-gradient-to-r from-brand via-brand-light to-brand-secondary"
                    aria-hidden
                  />
                )}
              </Link>
              <article className="p-5 sm:p-6">
                <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand/5 px-2.5 py-1 text-brand-dark dark:bg-brand/15 dark:text-brand-light">
                    <Calendar className="size-3.5 shrink-0" aria-hidden />
                    <time dateTime={item.createdAt}>{formatDate(item.createdAt)}</time>
                  </span>
                  {item.category ? (
                    <span className="inline-flex rounded-full bg-brand/10 px-2.5 py-1 text-brand-dark dark:bg-brand/15 dark:text-brand-light">
                      {newsCategoryLabel(item.category, t)}
                    </span>
                  ) : null}
                  {item.college?.name ? (
                    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-amber-900 dark:bg-amber-500/15 dark:text-amber-100">
                      {item.college.name}
                    </span>
                  ) : (
                    <span className="rounded-full bg-zinc-100 px-2.5 py-1 dark:bg-white/10">
                      {newsScopeBadge(item, t)}
                    </span>
                  )}
                  {item.author?.name ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 dark:bg-white/10">
                      <User className="size-3.5 shrink-0" aria-hidden />
                      {item.author.name}
                    </span>
                  ) : null}
                </div>
                <h2 className="text-xl font-black tracking-tight text-zinc-900 sm:text-2xl dark:text-white">
                  <Link to={detailPath(item.id)} className="hover:text-brand dark:hover:text-brand-light">
                    {item.title}
                  </Link>
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-zinc-600 sm:text-base dark:text-zinc-300">
                  {excerpt}
                  {excerpt.length >= 200 ? '…' : ''}
                </p>
                <Link
                  to={detailPath(item.id)}
                  className="mt-4 inline-block text-sm font-bold text-brand dark:text-brand-light"
                >
                  {t('news.readFullStory')}
                </Link>
              </article>
            </Card>
          </li>
        );
      })}
    </ol>
  );
}
