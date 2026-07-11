import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { KeyRound, Lock, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useCompletePasswordResetMutation } from '../api/hooks.js';
import { AuthInput } from '../components/auth/AuthInput.js';
import { AuthPageShell } from '../components/auth/AuthPageShell.js';
import { Alert } from '../components/ui/Alert.js';
import { Button } from '../components/ui/Button.js';
import { Field } from '../components/ui/Field.js';
import {
  completePasswordResetFormSchema,
  type CompletePasswordResetFormValues,
} from '../lib/form-schemas.js';

export function ResetPasswordPage() {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const complete = useCompletePasswordResetMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CompletePasswordResetFormValues>({
    resolver: zodResolver(completePasswordResetFormSchema),
    defaultValues: {
      email: '',
      resetCode: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  return (
    <AuthPageShell
      title={t('resetPasswordTitle')}
      subtitle={t('resetPasswordLead')}
      icon={KeyRound}
      footer={
        <p className="m-0 text-center text-sm text-zinc-600 dark:text-zinc-400">
          {t('resetPasswordBack')}{' '}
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
        {t('resetPasswordCodeHint')}
      </Alert>

      <form
        className="flex flex-col gap-4"
        onSubmit={handleSubmit((vals) => {
          complete.mutate(vals, {
            onSuccess: () => {
              toast.success(t('resetPasswordSuccess'));
              navigate('/login', { replace: true });
            },
            onError: (err: unknown) => {
              if (isAxiosError(err)) {
                const code = (err.response?.data as { error?: string } | undefined)?.error;
                if (code === 'Invalid reset credentials') {
                  toast.error(t('resetPasswordInvalid'));
                  return;
                }
                if (code === 'Reset code has expired. Submit a new request.') {
                  toast.error(t('resetPasswordExpired'));
                  return;
                }
              }
              toast.error(t('resetPasswordError'));
            },
          });
        })}
      >
        <Field label={t('emailLabel')} error={errors.email?.message}>
          <AuthInput icon={Mail} type="email" autoComplete="username" {...register('email')} />
        </Field>
        <Field label={t('resetPasswordCodeLabel')} error={errors.resetCode?.message}>
          <AuthInput
            icon={KeyRound}
            autoComplete="one-time-code"
            placeholder="A1B2C3D4"
            {...register('resetCode')}
          />
        </Field>
        <Field label={t('resetPasswordNewLabel')} error={errors.newPassword?.message}>
          <AuthInput icon={Lock} showPasswordToggle autoComplete="new-password" {...register('newPassword')} />
        </Field>
        <Field label={t('resetPasswordConfirmLabel')} error={errors.confirmPassword?.message}>
          <AuthInput
            icon={Lock}
            showPasswordToggle
            autoComplete="new-password"
            {...register('confirmPassword')}
          />
        </Field>
        <Button type="submit" disabled={complete.isPending} size="lg" className="mt-1 w-full py-3">
          {complete.isPending ? t('resetPasswordSubmitting') : t('resetPasswordSubmit')}
        </Button>
      </form>
    </AuthPageShell>
  );
}
