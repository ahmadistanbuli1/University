import { Loader2, Sparkles, Wand2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSummarizePublicNewsMutation } from '../../api/hooks.js';
import { cn } from '../../lib/cn.js';

type NewsArticleAiSummaryProps = {
  newsId: string;
  content: string;
  className?: string;
};

export function NewsArticleAiSummary({ newsId, content, className }: NewsArticleAiSummaryProps) {
  const { t, i18n } = useTranslation('nav');
  const summarize = useSummarizePublicNewsMutation();
  const [summary, setSummary] = useState<string | null>(null);
  const canRun = content.trim().length >= 40 && !summarize.isPending;

  const handleSummarize = () => {
    if (!canRun) return;
    summarize.mutate(
      {
        newsId,
        language: i18n.language.startsWith('en') ? 'en' : 'ar',
      },
      {
        onSuccess: (data) => setSummary(data.summary),
      }
    );
  };

  if (content.trim().length < 40) return null;

  return (
    <section
      className={cn(
        'overflow-hidden rounded-2xl border border-brand/15 bg-gradient-to-br from-brand/[0.06] via-white to-brand-secondary/[0.08] shadow-sm dark:border-brand-light/20 dark:from-brand/10 dark:via-zinc-900 dark:to-brand-secondary/10',
        className
      )}
      aria-live="polite"
    >
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-brand dark:text-brand-light">
            <Sparkles className="size-3.5" aria-hidden />
            {t('ai.publicBadge')}
          </p>
          <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
            {t('ai.publicLead')}
          </p>
        </div>

        <button
          type="button"
          onClick={handleSummarize}
          disabled={!canRun}
          className={cn(
            'inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold text-white shadow-lg transition',
            'bg-gradient-to-r from-brand via-brand-light to-brand-secondary',
            'hover:from-brand-dark hover:via-brand hover:to-brand-secondary-light',
            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
            'disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:outline-brand-light'
          )}
        >
          {summarize.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" aria-hidden />
              {t('ai.summarizingArticle')}
            </>
          ) : (
            <>
              <Wand2 className="size-4" aria-hidden />
              {summary ? t('ai.regenerateSummary') : t('ai.summarizeArticle')}
            </>
          )}
        </button>
      </div>

      {summarize.isError ? (
        <div className="border-t border-red-200/80 bg-red-50/80 px-5 py-3 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-200 sm:px-6">
          {t('ai.summaryFailed')}
        </div>
      ) : null}

      {summary ? (
        <div className="border-t border-brand/10 bg-white/70 px-5 py-5 backdrop-blur-sm dark:border-white/10 dark:bg-zinc-950/40 sm:px-6">
          <div className="mb-3 flex items-center gap-2">
            <span className="inline-flex size-8 items-center justify-center rounded-full bg-brand/10 text-brand dark:bg-brand/20 dark:text-brand-light">
              <Sparkles className="size-4" aria-hidden />
            </span>
            <div>
              <h2 className="text-sm font-black text-zinc-900 dark:text-white">{t('ai.aiSummaryTitle')}</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{t('ai.aiSummaryDisclaimer')}</p>
            </div>
          </div>
          <p className="text-base leading-8 text-zinc-700 dark:text-zinc-200">{summary}</p>
        </div>
      ) : null}
    </section>
  );
}
