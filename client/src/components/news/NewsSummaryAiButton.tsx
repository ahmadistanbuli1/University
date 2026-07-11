import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useSummarizeNewsMutation } from '../../api/hooks.js';
import { Button } from '../ui/Button.js';

type NewsSummaryAiButtonProps = {
  content: string;
  title?: string;
  onSummary: (summary: string) => void;
  disabled?: boolean;
  className?: string;
};

export function NewsSummaryAiButton({
  content,
  title,
  onSummary,
  disabled,
  className,
}: NewsSummaryAiButtonProps) {
  const { t, i18n } = useTranslation('nav');
  const summarize = useSummarizeNewsMutation();
  const trimmed = content.trim();
  const canRun = trimmed.length >= 40 && !disabled && !summarize.isPending;

  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      className={className}
      disabled={!canRun}
      onClick={() => {
        summarize.mutate(
          {
            content: trimmed,
            title: title?.trim() || undefined,
            language: i18n.language.startsWith('en') ? 'en' : 'ar',
          },
          {
            onSuccess: (data) => {
              onSummary(data.summary);
              toast.success(t('ai.summaryGenerated'));
            },
            onError: (err: unknown) => {
              const msg =
                err &&
                typeof err === 'object' &&
                'response' in err &&
                (err as { response?: { data?: { message?: string } } }).response?.data?.message;
              toast.error(typeof msg === 'string' ? msg : t('ai.summaryFailed'));
            },
          }
        );
      }}
    >
      <Sparkles className="size-4 shrink-0" aria-hidden />
      {summarize.isPending ? t('ai.generatingSummary') : t('ai.generateSummary')}
    </Button>
  );
}
