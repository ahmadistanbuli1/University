import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { KeyRound, Lock, Mail } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { axiosInstance } from '../api/http.js';
import { AuthInput } from '../components/auth/AuthInput.js';
import { AuthPageShell } from '../components/auth/AuthPageShell.js';
import { Button } from '../components/ui/Button.js';
import { Field } from '../components/ui/Field.js';
import { useAppDispatch } from '../hooks/redux.js';
import i18n from '../i18n/config.js';
import { loginFormSchema } from '../lib/form-schemas.js';
import { defaultRouteForRole } from '../lib/defaultRouteForRole.js';
import { setCredentials } from '../store/authSlice.js';

type LoginResponse = {
  user: { id: string; name: string; email: string; role: string };
};

type LoginForm = { email: string; password: string };

export function LoginPage() {
  const { t } = useTranslation('common');
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
  });

  const login = useMutation({
    mutationFn: async (body: LoginForm) => {
      const { data } = await axiosInstance.post<LoginResponse>('/api/auth/login', body);
      return data;
    },
    onSuccess: (data: LoginResponse) => {
      dispatch(setCredentials({ user: data.user }));
      toast.success(i18n.t('loginToastSuccess', { ns: 'common' }));
      navigate(defaultRouteForRole(data.user.role), { replace: true });
    },
    onError: () => {
      toast.error(i18n.t('loginError', { ns: 'common' }));
    },
  });

  return (
    <AuthPageShell
      title={t('loginTitle')}
      subtitle={t('loginLead')}
      icon={KeyRound}
      footer={
        <p className="m-0 text-center text-sm text-zinc-600 dark:text-zinc-400">
          {t('authContactAffairs')}
        </p>
      }
    >
      <form className="flex flex-col gap-5" onSubmit={handleSubmit((vals) => login.mutate(vals))}>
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
        <Field label={t('passwordLabel')} error={errors.password?.message}>
          <AuthInput
            icon={Lock}
            showPasswordToggle
            autoComplete="current-password"
            placeholder="••••••••"
            aria-invalid={!!errors.password}
            {...register('password')}
          />
        </Field>
        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-sm font-semibold text-brand no-underline hover:underline dark:text-brand-light"
          >
            {t('loginForgotPassword')}
          </Link>
        </div>
        <Button type="submit" disabled={login.isPending} size="lg" className="mt-1 w-full py-3">
          {login.isPending ? t('loginSubmitting') : t('loginSubmit')}
        </Button>
      </form>
    </AuthPageShell>
  );
}
