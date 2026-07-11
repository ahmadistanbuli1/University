import { zodResolver } from '@hookform/resolvers/zod';
import { Heart } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { z } from 'zod';
import {
  useMyTestimonialQuery,
  useUpsertTestimonialMutation,
} from '../../api/hooks.js';
import { Button } from '../ui/Button.js';
import { Card } from '../ui/Card.js';
import { Field } from '../ui/Field.js';
import { LoadingState } from '../ui/LoadingState.js';
import { StarRating } from '../ui/StarRating.js';
import { Textarea } from '../ui/Textarea.js';

const schema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(10).max(1000),
});

type FormValues = z.infer<typeof schema>;

export function StudentUniversityReviewCard() {
  const { t } = useTranslation('nav');
  const { data, isLoading } = useMyTestimonialQuery();
  const upsert = useUpsertTestimonialMutation();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { rating: 5, comment: '' },
  });

  const rating = watch('rating');

  useEffect(() => {
    if (data?.item) {
      reset({ rating: data.item.rating, comment: data.item.comment });
    }
  }, [data?.item, reset]);

  if (isLoading) return <LoadingState />;

  return (
    <Card>
      <div className="mb-4 flex items-center gap-2">
        <Heart className="size-5 text-brand-secondary" aria-hidden />
        <h2 className="m-0 text-lg font-semibold">{t('testimonials.rateUniversity')}</h2>
      </div>
      <p className="m-0 mb-4 text-sm text-zinc-500 dark:text-zinc-400">
        {t('testimonials.rateUniversityLead')}
      </p>
      <form
        className="flex flex-col gap-4"
        onSubmit={handleSubmit((vals) => {
          upsert.mutate(vals, {
            onSuccess: () => toast.success(t('testimonials.saved')),
            onError: () => toast.error(t('messages.loadError')),
          });
        })}
      >
        <Field label={t('testimonials.rating')} error={errors.rating?.message}>
          <StarRating value={rating} onChange={(v) => setValue('rating', v, { shouldValidate: true })} />
          <input type="hidden" {...register('rating', { valueAsNumber: true })} />
        </Field>
        <Field label={t('testimonials.yourReview')} error={errors.comment?.message}>
          <Textarea rows={4} {...register('comment')} placeholder={t('testimonials.commentPlaceholder')} />
        </Field>
        <Button type="submit" disabled={upsert.isPending}>
          {data?.item ? t('testimonials.updateReview') : t('testimonials.publishReview')}
        </Button>
      </form>
    </Card>
  );
}
