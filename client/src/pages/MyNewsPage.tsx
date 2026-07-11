import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { z } from 'zod';
import {
  useCollegesQuery,
  useDeleteNewsMutation,
  useMyNewsQuery,
  useNewsDetailQuery,
  useUpdateNewsMutation,
} from '../api/hooks.js';
import { NewsGalleryUpload } from '../components/news/NewsGalleryUpload.js';
import { NewsSummaryAiButton } from '../components/news/NewsSummaryAiButton.js';
import { MotionDialog } from '../components/motion/MotionDialog.js';
import { Alert } from '../components/ui/Alert.js';
import { Button } from '../components/ui/Button.js';
import { Card } from '../components/ui/Card.js';
import { Field } from '../components/ui/Field.js';
import { Input } from '../components/ui/Input.js';
import { LoadingState } from '../components/ui/LoadingState.js';
import { NewsCover } from '../components/ui/NewsCover.js';
import { NewsImageUpload } from '../components/ui/NewsImageUpload.js';
import { PageHeader } from '../components/ui/PageHeader.js';
import { Pagination } from '../components/ui/Pagination.js';
import { Select } from '../components/ui/Select.js';
import { Textarea } from '../components/ui/Textarea.js';
import {
  MANAGER_NEWS_CATEGORIES,
  NEWS_CATEGORIES,
  newsCategoryLabel,
  newsScopeBadge,
} from '../lib/news-categories.js';

const adminEditSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1).max(500),
  content: z.string().min(1),
  category: z.enum(['ANNOUNCEMENT', 'WORKSHOP', 'TRAINING', 'TUITION']),
  collegeId: z.string().optional(),
  enablePayNow: z.coerce.boolean().optional(),
  tuitionSemesterKey: z.enum(['semester-1', 'semester-2', '']).optional(),
});

const staffEditSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(1).max(500),
  content: z.string().min(1),
  category: z.enum(['ANNOUNCEMENT', 'WORKSHOP', 'TRAINING']),
});

type NewsItem = {
  id: string;
  title: string;
  summary?: string;
  content?: string;
  createdAt: string;
  imageUrl?: string | null;
  category?: string;
  enablePayNow?: boolean;
  tuitionSemesterKey?: string | null;
  college?: { id: string; name: string } | null;
  author?: { name?: string; role?: string };
  galleryImages?: Array<{ id: string; imageUrl: string }>;
};

type MyNewsPageProps = {
  variant: 'admin' | 'manager' | 'affairs';
  createPath: string;
};

function tuitionPayload(vals: z.infer<typeof adminEditSchema>) {
  return {
    enablePayNow: vals.category === 'TUITION' ? Boolean(vals.enablePayNow) : false,
    tuitionSemesterKey:
      vals.category === 'TUITION' && vals.enablePayNow && vals.tuitionSemesterKey
        ? (vals.tuitionSemesterKey as 'semester-1' | 'semester-2')
        : null,
  };
}

export function MyNewsPage({ variant, createPath }: MyNewsPageProps) {
  const { t } = useTranslation('nav');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<NewsItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<NewsItem | null>(null);
  const [editCoverFile, setEditCoverFile] = useState<File | null>(null);
  const [editCoverCleared, setEditCoverCleared] = useState(false);
  const [editGalleryFiles, setEditGalleryFiles] = useState<File[]>([]);
  const [removedGalleryIds, setRemovedGalleryIds] = useState<string[]>([]);

  const { data, isLoading, isError } = useMyNewsQuery(page, 10);
  const { data: editingDetail, isLoading: editDetailLoading } = useNewsDetailQuery(
    editing?.id ?? '',
    !!editing
  );
  const { data: colleges } = useCollegesQuery();
  const update = useUpdateNewsMutation();
  const remove = useDeleteNewsMutation();

  const isAdmin = variant === 'admin';

  const adminForm = useForm({
    resolver: zodResolver(adminEditSchema),
    defaultValues: {
      title: '',
      summary: '',
      content: '',
      category: 'ANNOUNCEMENT' as const,
      collegeId: '',
      enablePayNow: false,
      tuitionSemesterKey: 'semester-2',
    },
  });

  const staffForm = useForm({
    resolver: zodResolver(staffEditSchema),
    defaultValues: {
      title: '',
      summary: '',
      content: '',
      category: 'ANNOUNCEMENT' as const,
    },
  });

  const editCategory = isAdmin ? adminForm.watch('category') : staffForm.watch('category');
  const editEnablePayNow = adminForm.watch('enablePayNow');
  const adminEditContent = adminForm.watch('content');
  const adminEditTitle = adminForm.watch('title');
  const staffEditContent = staffForm.watch('content');
  const staffEditTitle = staffForm.watch('title');
  const detail = editingDetail as NewsItem | undefined;

  useEffect(() => {
    if (!editing || !detail) return;
    if (isAdmin) {
      const tuitionKey =
        detail.tuitionSemesterKey === 'semester-1' || detail.tuitionSemesterKey === 'semester-2'
          ? detail.tuitionSemesterKey
          : 'semester-2';
      adminForm.reset({
        title: detail.title,
        summary: detail.summary ?? '',
        content: detail.content ?? '',
        category: (detail.category ?? 'ANNOUNCEMENT') as z.infer<typeof adminEditSchema>['category'],
        collegeId: detail.college?.id ?? '',
        enablePayNow: detail.enablePayNow ?? false,
        tuitionSemesterKey: tuitionKey,
      });
    } else {
      staffForm.reset({
        title: detail.title,
        summary: detail.summary ?? '',
        content: detail.content ?? '',
        category: (detail.category ?? 'ANNOUNCEMENT') as z.infer<typeof staffEditSchema>['category'],
      });
    }
    setEditCoverFile(null);
    setEditCoverCleared(false);
    setEditGalleryFiles([]);
    setRemovedGalleryIds([]);
  }, [editing, detail, isAdmin, adminForm, staffForm]);

  if (isLoading && !data) return <LoadingState />;
  if (isError && !data) return <Alert variant="error">{t('messages.loadError')}</Alert>;

  const items = (data?.items ?? []) as NewsItem[];

  return (
    <section className="flex flex-col gap-6">
      <PageHeader title={t('headings.myNews')} />

      <Alert variant="info">{t('news.myNewsLead')}</Alert>

      <div className="flex flex-wrap gap-2">
        <Link
          to={createPath}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--color-text-primary)] ring-1 ring-inset ring-[var(--color-border)] transition hover:bg-zinc-50 dark:bg-[var(--color-surface-dark)] dark:text-[var(--color-text-primary-dark)] dark:ring-[var(--color-border-dark)] dark:hover:bg-zinc-800/80"
        >
          {t('labels.publishNews')}
        </Link>
      </div>

      {!items.length ? (
        <Card className="p-6 text-center text-sm text-zinc-600 dark:text-zinc-300">
          <p className="m-0">{t('news.noMyNews')}</p>
          <Link
            to={createPath}
            className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand to-brand-light px-4 py-2 text-sm font-semibold text-white shadow-md"
          >
            {t('labels.publishNews')}
          </Link>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {items.map((n) => (
            <Card key={n.id} className="overflow-hidden p-0">
              {n.imageUrl ? (
                <NewsCover imageUrl={n.imageUrl} alt={n.title} heightClass="h-40" />
              ) : null}
              <div className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="m-0 text-xs font-semibold text-brand dark:text-brand-light">
                      {newsCategoryLabel(n.category, t)} · {newsScopeBadge(n, t)}
                    </p>
                    <h3 className="m-0 mt-1 font-semibold">{n.title}</h3>
                    <p className="m-0 mt-1 text-xs text-zinc-500">
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-wrap gap-2">
                    <Button type="button" variant="secondary" size="sm" onClick={() => setEditing(n)}>
                      {t('news.edit')}
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => setDeleteTarget(n)}
                    >
                      {t('news.delete')}
                    </Button>
                  </div>
                </div>
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300">{n.summary ?? '—'}</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      {data && data.total > 0 ? (
        <Pagination
          page={page}
          pageSize={data.pageSize}
          total={data.total}
          onPageChange={setPage}
          summary={
            <>
              {t('labels.page')} {page}
            </>
          }
        />
      ) : null}

      <MotionDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title={t('news.delete')}
      >
        <p className="text-sm text-zinc-600 dark:text-zinc-300">
          {t('news.confirmDelete', { title: deleteTarget?.title ?? '' })}
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={() => setDeleteTarget(null)}>
            {t('labels.cancel')}
          </Button>
          <Button
            type="button"
            variant="danger"
            disabled={remove.isPending}
            onClick={() => {
              if (!deleteTarget) return;
              remove.mutate(deleteTarget.id, {
                onSuccess: () => {
                  toast.success(t('news.deleted'));
                  setDeleteTarget(null);
                },
                onError: () => toast.error(t('messages.loadError')),
              });
            }}
          >
            {t('news.delete')}
          </Button>
        </div>
      </MotionDialog>

      <MotionDialog
        open={!!editing}
        onClose={() => setEditing(null)}
        title={t('news.editNews')}
        className="max-w-2xl"
      >
        {editDetailLoading && !detail ? (
          <LoadingState />
        ) : isAdmin ? (
          <form
            className="flex flex-col gap-4"
            onSubmit={adminForm.handleSubmit((vals) => {
              if (!editing) return;
              const tuition = tuitionPayload(vals);
              update.mutate(
                {
                  id: editing.id,
                  body: {
                    title: vals.title,
                    summary: vals.summary,
                    content: vals.content,
                    category: vals.category,
                    collegeId: vals.collegeId || null,
                    ...tuition,
                    ...(editCoverCleared ? { imageUrl: null } : {}),
                    removedGalleryIds,
                  },
                  coverFile: editCoverFile,
                  galleryFiles: editGalleryFiles,
                },
                {
                  onSuccess: () => {
                    toast.success(t('news.updated'));
                    setEditing(null);
                  },
                  onError: () => toast.error(t('messages.loadError')),
                }
              );
            })}
          >
            <NewsImageUpload
              file={editCoverFile}
              onFileChange={setEditCoverFile}
              previewUrl={detail?.imageUrl}
              previewCleared={editCoverCleared}
              onClearPreview={() => setEditCoverCleared(true)}
              disabled={update.isPending}
            />
            <Field label={t('labels.title')} error={adminForm.formState.errors.title?.message}>
              <Input {...adminForm.register('title')} />
            </Field>
            <Field label={t('news.fullContent')} error={adminForm.formState.errors.content?.message}>
              <Textarea rows={8} {...adminForm.register('content')} />
            </Field>
            <Field label={t('news.summary')} error={adminForm.formState.errors.summary?.message}>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <NewsSummaryAiButton
                  content={adminEditContent ?? ''}
                  title={adminEditTitle}
                  onSummary={(s) =>
                    adminForm.setValue('summary', s, { shouldValidate: true, shouldDirty: true })
                  }
                  disabled={update.isPending}
                />
                <span className="text-xs text-zinc-500 dark:text-zinc-400">{t('ai.summaryHint')}</span>
              </div>
              <Textarea rows={3} {...adminForm.register('summary')} />
            </Field>
            <NewsGalleryUpload
              newFiles={editGalleryFiles}
              onNewFilesChange={setEditGalleryFiles}
              existing={detail?.galleryImages}
              removedIds={removedGalleryIds}
              onToggleRemoveExisting={(id) =>
                setRemovedGalleryIds((prev) =>
                  prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                )
              }
              disabled={update.isPending}
            />
            <Field label={t('news.filterCategory')}>
              <Select {...adminForm.register('category')}>
                {NEWS_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {newsCategoryLabel(c, t)}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label={t('news.targetCollege')}>
              <Select {...adminForm.register('collegeId')}>
                <option value="">{t('news.universityWide')}</option>
                {colleges?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            {editCategory === 'TUITION' ? (
              <>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" {...adminForm.register('enablePayNow')} />
                  {t('tuition.enablePaymentOnDashboard')}
                </label>
                {editEnablePayNow ? (
                  <Field label={t('tuition.tuitionSemesterTarget')}>
                    <Select {...adminForm.register('tuitionSemesterKey')}>
                      <option value="semester-1">{t('tuition.payFirstSemesterFees')}</option>
                      <option value="semester-2">{t('tuition.paySecondSemesterFees')}</option>
                    </Select>
                  </Field>
                ) : null}
              </>
            ) : null}
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
                {t('labels.cancel')}
              </Button>
              <Button type="submit" disabled={update.isPending}>
                {t('labels.save')}
              </Button>
            </div>
          </form>
        ) : (
          <form
            className="flex flex-col gap-4"
            onSubmit={staffForm.handleSubmit((vals) => {
              if (!editing) return;
              update.mutate(
                {
                  id: editing.id,
                  body: {
                    title: vals.title,
                    summary: vals.summary,
                    content: vals.content,
                    category: vals.category,
                    ...(editCoverCleared ? { imageUrl: null } : {}),
                    removedGalleryIds,
                  },
                  coverFile: editCoverFile,
                  galleryFiles: editGalleryFiles,
                },
                {
                  onSuccess: () => {
                    toast.success(t('news.updated'));
                    setEditing(null);
                  },
                  onError: () => toast.error(t('messages.loadError')),
                }
              );
            })}
          >
            <NewsImageUpload
              file={editCoverFile}
              onFileChange={setEditCoverFile}
              previewUrl={detail?.imageUrl}
              previewCleared={editCoverCleared}
              onClearPreview={() => setEditCoverCleared(true)}
              disabled={update.isPending}
            />
            <Field label={t('labels.title')} error={staffForm.formState.errors.title?.message}>
              <Input {...staffForm.register('title')} />
            </Field>
            <Field label={t('news.fullContent')} error={staffForm.formState.errors.content?.message}>
              <Textarea rows={8} {...staffForm.register('content')} />
            </Field>
            <Field label={t('news.summary')} error={staffForm.formState.errors.summary?.message}>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <NewsSummaryAiButton
                  content={staffEditContent ?? ''}
                  title={staffEditTitle}
                  onSummary={(s) =>
                    staffForm.setValue('summary', s, { shouldValidate: true, shouldDirty: true })
                  }
                  disabled={update.isPending}
                />
                <span className="text-xs text-zinc-500 dark:text-zinc-400">{t('ai.summaryHint')}</span>
              </div>
              <Textarea rows={3} {...staffForm.register('summary')} />
            </Field>
            <NewsGalleryUpload
              newFiles={editGalleryFiles}
              onNewFilesChange={setEditGalleryFiles}
              existing={detail?.galleryImages}
              removedIds={removedGalleryIds}
              onToggleRemoveExisting={(id) =>
                setRemovedGalleryIds((prev) =>
                  prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                )
              }
              disabled={update.isPending}
            />
            <Field label={t('news.filterCategory')}>
              <Select {...staffForm.register('category')}>
                {MANAGER_NEWS_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {newsCategoryLabel(c, t)}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
                {t('labels.cancel')}
              </Button>
              <Button type="submit" disabled={update.isPending}>
                {t('labels.save')}
              </Button>
            </div>
          </form>
        )}
      </MotionDialog>
    </section>
  );
}
