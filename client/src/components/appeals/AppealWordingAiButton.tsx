import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useSuggestAppealWordingMutation } from '../../api/hooks.js';
import { Button } from '../ui/Button.js';

type AppealWordingAiButtonProps = {
  reason: string;
  courseName?: string;
  onSuggested: (wording: string) => void;
  disabled?: boolean;
  className?: string;
};

export function AppealWordingAiButton({
  reason,
  courseName,
  onSuggested,
  disabled,
  className,
}: AppealWordingAiButtonProps) {
  const { t, i18n } = useTranslation('nav');
  const suggest = useSuggestAppealWordingMutation();
  const trimmed = reason.trim();
  const canRun = trimmed.length >= 5 && !disabled && !suggest.isPending;

  return (
    <Button
      type="button"
      variant="secondary"
      size="sm"
      className={className}
      disabled={!canRun}
      onClick={() => {
        suggest.mutate(
          {
            reason: trimmed,
            courseName: courseName?.trim() || undefined,
            language: i18n.language.startsWith('en') ? 'en' : 'ar',
          },
          {
            onSuccess: (data) => {
              onSuggested(data.suggestedReason);
              toast.success(t('ai.appealWordingGenerated'));
            },
            onError: (err: unknown) => {
              const msg =
                err &&
                typeof err === 'object' &&
                'response' in err &&
                (err as { response?: { data?: { message?: string } } }).response?.data?.message;
              toast.error(typeof msg === 'string' ? msg : t('ai.appealWordingFailed'));
            },
          }
        );
      }}
    >
      <Sparkles className="size-4 shrink-0" aria-hidden />
      {suggest.isPending ? t('ai.generatingAppealWording') : t('ai.suggestAppealWording')}
    </Button>
  );
}
