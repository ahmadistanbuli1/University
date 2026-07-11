import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { z } from 'zod';
import { useCreateNewsMutation } from '../api/hooks.js';
import { NewsGalleryUpload } from '../components/news/NewsGalleryUpload.js';
import { NewsSummaryAiButton } from '../components/news/NewsSummaryAiButton.js';
import { Alert } from '../components/ui/Alert.js';
import { Button } from '../components/ui/Button.js';
import { Card } from '../components/ui/Card.js';
import { Field } from '../components/ui/Field.js';
import { Input } from '../components/ui/Input.js';
import { NewsImageUpload } from '../components/ui/NewsImageUpload.js';
import { PageHeader } from '../components/ui/PageHeader.js';
import { Select } from '../components/ui/Select.js';
import { Textarea } from '../components/ui/Textarea.js';
import { MANAGER_NEWS_CATEGORIES, newsCategoryLabel } from '../lib/news-categories.js';

const affairsNewsSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1).max(500),
  content: z.string().min(1),
  category: z.enum(['ANNOUNCEMENT', 'WORKSHOP', 'TRAINING']),
});

type AffairsNewsForm = z.infer<typeof affairsNewsSchema>;

export function AffairsNewsPage() {
  const { t } = useTranslation('nav');
  const create = useCreateNewsMutation();
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<File[]>([]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AffairsNewsForm>({
    resolver: zodResolver(affairsNewsSchema),
    defaultValues: {
      title: '',
      summary: '',
      content: '',
      category: 'ANNOUNCEMENT',
    },
  });

  const content = watch('content');
  const title = watch('title');

  return (
    <section className="flex flex-col gap-6">
      <PageHeader title={t('headings.affairsNews')} />

      <Alert variant="info">{t('news.affairsPublishHint')}</Alert>

      <Card className="max-w-2xl">
        <form
          className="flex flex-col gap-4"
          onSubmit={handleSubmit((vals) => {
            create.mutate(
              {
                body: {
                  title: vals.title,
                  summary: vals.summary,
                  content: vals.content,
                  category: vals.category,
                  collegeId: null,
                },
                coverFile,
                galleryFiles,
              },
              {
                onSuccess: () => {
                  toast.success(t('messages.newsCreated'));
                  reset();
                  setCoverFile(null);
                  setGalleryFiles([]);
                },
                onError: () => toast.error(t('messages.loadError')),
              }
            );
          })}
        >
          <NewsImageUpload file={coverFile} onFileChange={setCoverFile} disabled={create.isPending} />
          <Field label={t('labels.title')} error={errors.title?.message}>
            <Input aria-invalid={!!errors.title} {...register('title')} />
          </Field>
          <Field label={t('news.fullContent')} error={errors.content?.message}>
            <Textarea rows={8} aria-invalid={!!errors.content} {...register('content')} />
          </Field>
          <Field label={t('news.summary')} error={errors.summary?.message}>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <NewsSummaryAiButton
                content={content ?? ''}
                title={title}
                onSummary={(s) => setValue('summary', s, { shouldValidate: true, shouldDirty: true })}
                disabled={create.isPending}
              />
              <span className="text-xs text-zinc-500 dark:text-zinc-400">{t('ai.summaryHint')}</span>
            </div>
            <Textarea rows={3} aria-invalid={!!errors.summary} {...register('summary')} />
          </Field>
          <NewsGalleryUpload
            newFiles={galleryFiles}
            onNewFilesChange={setGalleryFiles}
            removedIds={[]}
            onToggleRemoveExisting={() => undefined}
            disabled={create.isPending}
          />
          <Field label={t('news.filterCategory')}>
            <Select {...register('category')}>
              {MANAGER_NEWS_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {newsCategoryLabel(c, t)}
                </option>
              ))}
            </Select>
          </Field>
          <Button type="submit" disabled={create.isPending}>
            {t('labels.publishNews')}
          </Button>
        </form>
      </Card>
    </section>
  );
}
