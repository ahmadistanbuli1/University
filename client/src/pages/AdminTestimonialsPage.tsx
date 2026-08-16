import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  useAdminDeleteTestimonialMutation,
  useTestimonialsQuery,
  type TestimonialItem,
} from '../api/hooks.js';
import { MotionDialog } from '../components/motion/MotionDialog.js';
import { Alert } from '../components/ui/Alert.js';
import { Button } from '../components/ui/Button.js';
import { Card } from '../components/ui/Card.js';
import { LoadingState } from '../components/ui/LoadingState.js';
import { PageHeader } from '../components/ui/PageHeader.js';
import { StarRating } from '../components/ui/StarRating.js';

export function AdminTestimonialsPage() {
  const { t } = useTranslation('nav');
  const { data, isLoading, isError } = useTestimonialsQuery();
  const remove = useAdminDeleteTestimonialMutation();
  const [deleteTarget, setDeleteTarget] = useState<TestimonialItem | null>(null);

  if (isLoading) return <LoadingState />;
  if (isError) return <Alert variant="error">{t('messages.loadError')}</Alert>;

  const items = (data?.items ?? []) as TestimonialItem[];

  return (
    <section className="flex flex-col gap-6">
      <PageHeader title={t('testimonials.adminTitle')} description={t('testimonials.adminLead')} />

      {!items.length ? (
        <Alert variant="info">{t('testimonials.adminEmpty')}</Alert>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-4 p-0">
          {items.map((item) => (
            <li key={item.id}>
              <Card className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <p className="m-0 font-bold text-zinc-900 dark:text-white">{item.studentName}</p>
                  {item.collegeName ? (
                    <p className="m-0 mt-0.5 text-sm text-brand dark:text-brand-light">
                      {item.collegeName}
                    </p>
                  ) : null}
                  <StarRating value={item.rating} readOnly size="sm" className="mt-2" />
                  <p className="m-0 mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {item.comment}
                  </p>
                  <p className="m-0 mt-2 text-xs text-zinc-400">
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  className="shrink-0"
                  disabled={remove.isPending}
                  onClick={() => setDeleteTarget(item)}
                >
                  <Trash2 className="size-4" aria-hidden />
                  {t('testimonials.delete')}
                </Button>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <MotionDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title={t('testimonials.delete')}
      >
        <p className="text-sm text-zinc-600 dark:text-zinc-300">
          {t('testimonials.confirmDelete')}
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
                  toast.success(t('testimonials.deleted'));
                  setDeleteTarget(null);
                },
                onError: () => toast.error(t('messages.loadError')),
              });
            }}
          >
            {t('testimonials.delete')}
          </Button>
        </div>
      </MotionDialog>
    </section>
  );
}
