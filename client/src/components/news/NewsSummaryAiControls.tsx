import type { Control, FieldPath, FieldValues, UseFormSetValue } from 'react-hook-form';
import { useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { NewsSummaryAiButton } from './NewsSummaryAiButton.js';

type NewsSummaryAiControlsProps<T extends FieldValues> = {
  control: Control<T>;
  setValue: UseFormSetValue<T>;
  contentName?: FieldPath<T>;
  titleName?: FieldPath<T>;
  summaryName?: FieldPath<T>;
  disabled?: boolean;
};

/**
 * Isolates useWatch re-renders so typing title/content does not re-render
 * the rest of the news form (cover preview, gallery, etc.).
 */
export function NewsSummaryAiControls<T extends FieldValues>({
  control,
  setValue,
  contentName = 'content' as FieldPath<T>,
  titleName = 'title' as FieldPath<T>,
  summaryName = 'summary' as FieldPath<T>,
  disabled,
}: NewsSummaryAiControlsProps<T>) {
  const { t } = useTranslation('nav');
  const content = useWatch({ control, name: contentName });
  const title = useWatch({ control, name: titleName });

  const contentStr = typeof content === 'string' ? content : '';
  const titleStr = typeof title === 'string' ? title : undefined;

  return (
    <div className="mb-2 flex flex-wrap items-center gap-2">
      <NewsSummaryAiButton
        content={contentStr}
        title={titleStr}
        onSummary={(s) =>
          setValue(summaryName, s as T[typeof summaryName], {
            shouldValidate: true,
            shouldDirty: true,
          })
        }
        disabled={disabled}
      />
      <span className="text-xs text-zinc-500 dark:text-zinc-400">{t('ai.summaryHint')}</span>
    </div>
  );
}
