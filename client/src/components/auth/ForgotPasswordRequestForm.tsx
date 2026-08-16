import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { IdCard, Mail } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import { useSubmitPasswordResetRequestMutation } from '../../api/hooks.js';
import { AuthInput } from './AuthInput.js';
import { Alert } from '../ui/Alert.js';
import { Button } from '../ui/Button.js';
import { Field } from '../ui/Field.js';
import { Textarea } from '../ui/Textarea.js';
import {
  forgotPasswordFormSchema,
  type ForgotPasswordFormValues,
} from '../../lib/form-schemas.js';

type ForgotPasswordRequestFormProps = {
  defaultEmail?: string;
  submitSize?: 'md' | 'lg';
  submitClassName?: string;
};

export function ForgotPasswordRequestForm({
  defaultEmail = '',
  submitSize = 'lg',
  submitClassName = 'mt-1 w-full py-3',
}: ForgotPasswordRequestFormProps) {
  const { t } = useTranslation('common');
  const submit = useSubmitPasswordResetRequestMutation();
  const uniInputRef = useRef<HTMLInputElement>(null);
  const nationalInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues: { email: defaultEmail, note: '' },
  });

  useEffect(() => {
    if (defaultEmail) setValue('email', defaultEmail);
  }, [defaultEmail, setValue]);

  return (
    <>
      <Alert variant="info" className="mb-5 text-sm">
        {t('forgotPasswordDocsHint')}
      </Alert>

      <form
        className="flex flex-col gap-4"
        onSubmit={handleSubmit((vals) => {
          const uniFile = uniInputRef.current?.files?.[0];
          const nationalFile = nationalInputRef.current?.files?.[0];
          if (!uniFile || !nationalFile) {
            toast.error(t('forgotPasswordPhotosRequired'));
            return;
          }
          const fd = new FormData();
          fd.append('email', vals.email);
          if (vals.note) fd.append('note', vals.note);
          fd.append('universityIdPhoto', uniFile);
          fd.append('nationalIdPhoto', nationalFile);
          submit.mutate(fd, {
            onSuccess: () => {
              toast.success(t('forgotPasswordSubmitted'));
              reset({ email: defaultEmail, note: '' });
              if (uniInputRef.current) uniInputRef.current.value = '';
              if (nationalInputRef.current) nationalInputRef.current.value = '';
            },
            onError: (err: unknown) => {
              if (isAxiosError(err)) {
                const code = (err.response?.data as { error?: string } | undefined)?.error;
                if (code === 'A password reset request is already pending review') {
                  toast.error(t('forgotPasswordPending'));
                  return;
                }
                if (code === 'No student account found for this email') {
                  toast.error(t('forgotPasswordNoAccount'));
                  return;
                }
              }
              toast.error(t('forgotPasswordError'));
            },
          });
        })}
      >
        <Field label={t('emailLabel')} error={errors.email?.message}>
          <AuthInput
            icon={Mail}
            type="email"
            autoComplete="username"
            placeholder="name@university.edu"
            aria-invalid={!!errors.email}
            {...register('email')}
          />
        </Field>

        <Field label={t('forgotPasswordUniversityIdPhoto')}>
          <div className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50/80 px-3 py-2 dark:border-white/10 dark:bg-zinc-900/50">
            <IdCard className="size-4 shrink-0 text-zinc-400" aria-hidden />
            <input
              ref={uniInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="block w-full text-sm file:me-3 file:rounded-lg file:border-0 file:bg-brand/10 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-brand"
            />
          </div>
        </Field>

        <Field label={t('forgotPasswordNationalIdPhoto')}>
          <div className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50/80 px-3 py-2 dark:border-white/10 dark:bg-zinc-900/50">
            <IdCard className="size-4 shrink-0 text-zinc-400" aria-hidden />
            <input
              ref={nationalInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="block w-full text-sm file:me-3 file:rounded-lg file:border-0 file:bg-brand/10 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-brand"
            />
          </div>
        </Field>

        <Field label={t('forgotPasswordNote')} error={errors.note?.message}>
          <Textarea rows={3} placeholder={t('forgotPasswordNotePlaceholder')} {...register('note')} />
        </Field>

        <Button type="submit" disabled={submit.isPending} size={submitSize} className={submitClassName}>
          {submit.isPending ? t('forgotPasswordSubmitting') : t('forgotPasswordSubmit')}
        </Button>
      </form>
    </>
  );
}
