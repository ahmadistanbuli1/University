import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { IdCard, Mail, ShieldQuestion } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { useSubmitPasswordResetRequestMutation } from '../api/hooks.js';
import { AuthInput } from '../components/auth/AuthInput.js';
import { AuthPageShell } from '../components/auth/AuthPageShell.js';
import { Alert } from '../components/ui/Alert.js';
import { Button } from '../components/ui/Button.js';
import { Field } from '../components/ui/Field.js';
import { Textarea } from '../components/ui/Textarea.js';
import {
  forgotPasswordFormSchema,
  type ForgotPasswordFormValues,
} from '../lib/form-schemas.js';

export function ForgotPasswordPage() {
  const { t } = useTranslation('common');
  const submit = useSubmitPasswordResetRequestMutation();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues: { email: '', note: '' },
  });

  return (
    <AuthPageShell
      title={t('forgotPasswordTitle')}
      subtitle={t('forgotPasswordLead')}
      icon={ShieldQuestion}
      footer={
        <p className="m-0 text-center text-sm text-zinc-600 dark:text-zinc-400">
          {t('forgotPasswordBack')}{' '}
          <Link
            to="/login"
            className="font-bold text-brand no-underline hover:underline dark:text-brand-light"
          >
            {t('navLogin')}
          </Link>
        </p>
      }
    >
      <Alert variant="info" className="mb-5 text-sm">
        {t('forgotPasswordDocsHint')}
      </Alert>

      <form
        className="flex flex-col gap-4"
        onSubmit={handleSubmit((vals) => {
          const uniInput = document.getElementById('uni-id-photo') as HTMLInputElement | null;
          const nationalInput = document.getElementById('national-id-photo') as HTMLInputElement | null;
          const uniFile = uniInput?.files?.[0];
          const nationalFile = nationalInput?.files?.[0];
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
              reset();
              if (uniInput) uniInput.value = '';
              if (nationalInput) nationalInput.value = '';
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
              id="uni-id-photo"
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
              id="national-id-photo"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="block w-full text-sm file:me-3 file:rounded-lg file:border-0 file:bg-brand/10 file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-brand"
            />
          </div>
        </Field>

        <Field label={t('forgotPasswordNote')} error={errors.note?.message}>
          <Textarea rows={3} placeholder={t('forgotPasswordNotePlaceholder')} {...register('note')} />
        </Field>

        <Button type="submit" disabled={submit.isPending} size="lg" className="mt-1 w-full py-3">
          {submit.isPending ? t('forgotPasswordSubmitting') : t('forgotPasswordSubmit')}
        </Button>
      </form>
    </AuthPageShell>
  );
}
