import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound, Lock, ShieldQuestion } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useMatch } from 'react-router-dom';
import { toast } from 'sonner';
import { useChangePasswordMutation, useMeQuery } from '../api/hooks.js';
import { AuthInput } from '../components/auth/AuthInput.js';
import { ForgotPasswordRequestForm } from '../components/auth/ForgotPasswordRequestForm.js';
import { Alert } from '../components/ui/Alert.js';
import { Button } from '../components/ui/Button.js';
import { Card } from '../components/ui/Card.js';
import { Field } from '../components/ui/Field.js';
import { PageHeader } from '../components/ui/PageHeader.js';
import { changePasswordFormSchema, type ChangePasswordFormValues } from '../lib/form-schemas.js';

export function StudentSecurityPage() {
  const { t } = useTranslation('nav');
  const { t: tc } = useTranslation('common');
  const isResetRequest = Boolean(useMatch('/student/security/reset-request'));
  const changePassword = useChangePasswordMutation();
  const me = useMeQuery();
  const email =
    typeof me.data?.email === 'string' ? me.data.email : '';

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePasswordFormValues>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  return (
    <section className="flex flex-col gap-6">
      <PageHeader title={t('headings.studentSecurity')} description={t('security.lead')} />

      {isResetRequest ? (
        <Card className="max-w-lg">
          <h2 className="m-0 mb-1 flex items-center gap-2 text-lg font-semibold">
            <ShieldQuestion className="size-5 text-brand" aria-hidden />
            {tc('forgotPasswordTitle')}
          </h2>
          <p className="m-0 mb-5 text-sm text-zinc-600 dark:text-zinc-400">{tc('forgotPasswordLead')}</p>
          <ForgotPasswordRequestForm
            defaultEmail={email}
            submitSize="md"
            submitClassName="mt-1"
          />
          <Link
            to="/student/security"
            className="mt-4 inline-block text-sm font-semibold text-brand no-underline hover:underline dark:text-brand-light"
          >
            {t('security.backToChangePassword')}
          </Link>
        </Card>
      ) : (
        <>
          <Card className="max-w-lg">
            <h2 className="m-0 mb-1 flex items-center gap-2 text-lg font-semibold">
              <KeyRound className="size-5 text-brand" aria-hidden />
              {t('security.changePasswordTitle')}
            </h2>
            <p className="m-0 mb-5 text-sm text-zinc-600 dark:text-zinc-400">
              {t('security.changePasswordHint')}
            </p>

            <form
              className="flex flex-col gap-4"
              onSubmit={handleSubmit((vals) => {
                changePassword.mutate(vals, {
                  onSuccess: () => {
                    toast.success(t('security.passwordChanged'));
                    reset();
                  },
                  onError: (err: unknown) => {
                    const msg =
                      err &&
                      typeof err === 'object' &&
                      'response' in err &&
                      (err as { response?: { data?: { error?: string } } }).response?.data?.error;
                    if (msg === 'Current password is incorrect') {
                      toast.error(t('security.currentPasswordWrong'));
                      return;
                    }
                    toast.error(t('messages.loadError'));
                  },
                });
              })}
            >
              <Field label={t('security.currentPassword')} error={errors.currentPassword?.message}>
                <AuthInput
                  icon={Lock}
                  showPasswordToggle
                  autoComplete="current-password"
                  aria-invalid={!!errors.currentPassword}
                  {...register('currentPassword')}
                />
              </Field>
              <Field label={t('security.newPassword')} error={errors.newPassword?.message}>
                <AuthInput
                  icon={Lock}
                  showPasswordToggle
                  autoComplete="new-password"
                  aria-invalid={!!errors.newPassword}
                  {...register('newPassword')}
                />
              </Field>
              <Field label={t('security.confirmPassword')} error={errors.confirmPassword?.message}>
                <AuthInput
                  icon={Lock}
                  showPasswordToggle
                  autoComplete="new-password"
                  aria-invalid={!!errors.confirmPassword}
                  {...register('confirmPassword')}
                />
              </Field>
              <Button type="submit" disabled={changePassword.isPending} className="mt-1">
                {changePassword.isPending ? t('security.updatingPassword') : t('security.updatePassword')}
              </Button>
            </form>
          </Card>

          <Alert variant="info" className="max-w-lg">
            <p className="m-0 text-sm">{t('security.forgotHint')}</p>
            <Link
              to="/student/security/reset-request"
              className="mt-2 inline-block text-sm font-semibold text-brand no-underline hover:underline dark:text-brand-light"
            >
              {t('security.forgotLink')}
            </Link>
          </Alert>
        </>
      )}
    </section>
  );
}
