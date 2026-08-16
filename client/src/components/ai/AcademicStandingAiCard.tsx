import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useExplainAcademicStandingMutation } from '../../api/hooks.js';
import { Alert } from '../ui/Alert.js';
import { Button } from '../ui/Button.js';
import { Card } from '../ui/Card.js';

export function AcademicStandingAiCard() {
  const { t, i18n } = useTranslation('nav');
  const explain = useExplainAcademicStandingMutation();
  const [text, setText] = useState<string | null>(null);

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="m-0 text-base font-semibold text-zinc-900 dark:text-zinc-50">
            {t('ai.academicStandingTitle')}
          </h2>
          <p className="m-0 mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {t('ai.academicStandingHint')}
          </p>
        </div>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="inline-flex shrink-0 items-center gap-1.5"
          disabled={explain.isPending}
          onClick={() => {
            explain.mutate(
              { language: i18n.language.startsWith('en') ? 'en' : 'ar' },
              {
                onSuccess: (data) => {
                  setText(data.explanation);
                  toast.success(t('ai.academicStandingGenerated'));
                },
                onError: (err: unknown) => {
                  const msg =
                    err &&
                    typeof err === 'object' &&
                    'response' in err &&
                    (err as { response?: { data?: { message?: string } } }).response?.data
                      ?.message;
                  toast.error(
                    typeof msg === 'string' ? msg : t('ai.academicStandingFailed')
                  );
                },
              }
            );
          }}
        >
          <Sparkles className="size-4 shrink-0" aria-hidden />
          {explain.isPending
            ? t('ai.generatingAcademicStanding')
            : text
              ? t('ai.regenerateAcademicStanding')
              : t('ai.explainAcademicStanding')}
        </Button>
      </div>

      {text ? (
        <div className="rounded-2xl border border-brand/15 bg-brand/[0.04] px-4 py-3 dark:border-brand/25 dark:bg-brand/10">
          <p className="m-0 whitespace-pre-wrap text-sm leading-relaxed text-zinc-800 dark:text-zinc-100">
            {text}
          </p>
          <p className="m-0 mt-2 text-xs text-zinc-500 dark:text-zinc-400">
            {t('ai.academicStandingDisclaimer')}
          </p>
        </div>
      ) : null}

      {explain.isError && !text ? (
        <Alert variant="error">{t('ai.academicStandingFailed')}</Alert>
      ) : null}
    </Card>
  );
}
