import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { IdCard, Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { axiosInstance } from '../api/http.js';
import { useSubmitPasswordResetRequestMutation } from '../api/hooks.js';
import { AuthInput } from '../components/auth/AuthInput.js';
import { Alert } from '../components/ui/Alert.js';
import { Button } from '../components/ui/Button.js';
import CursorGrid from '../components/ui/CursorGrid.js';
import { Field } from '../components/ui/Field.js';
import { Textarea } from '../components/ui/Textarea.js';
import { useAppDispatch, useAppSelector } from '../hooks/redux.js';
import i18n from '../i18n/config.js';
import spuLogo from '../images/spu.png';
import { BRAND } from '../lib/brand.js';
import { cn } from '../lib/cn.js';
import { defaultRouteForRole } from '../lib/defaultRouteForRole.js';
import {
  forgotPasswordFormSchema,
  loginFormSchema,
  type ForgotPasswordFormValues,
} from '../lib/form-schemas.js';
import { setCredentials } from '../store/authSlice.js';

type LoginResponse = {
  user: { id: string; name: string; email: string; role: string };
};

type LoginForm = { email: string; password: string };
type AuthMode = 'login' | 'forgot';

export function LoginPage() {
  const { t } = useTranslation('common');
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const isDark = useAppSelector((s) => s.theme.mode === 'dark');
  const [mode, setMode] = useState<AuthMode>('login');
  const submitReset = useSubmitPasswordResetRequestMutation();

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: { email: '', password: '' },
  });

  const forgotForm = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues: { email: '', note: '' },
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

  const switchToForgot = () => {
    forgotForm.reset({ email: loginForm.getValues('email'), note: '' });
    setMode('forgot');
  };

  const switchToLogin = () => {
    loginForm.reset({ email: forgotForm.getValues('email'), password: '' });
    setMode('login');
  };

  return (
    <div className="relative isolate flex min-h-[calc(100vh-7.5rem)] flex-1 flex-col">
      <div className="absolute inset-0 z-0 overflow-hidden">
        <CursorGrid
          cellSize={70}
          color={isDark ? BRAND.primaryLight : BRAND.primary}
          radius={140}
          falloff="smooth"
          holdTime={400}
          fadeDuration={800}
          lineWidth={1.2}
          maxOpacity={isDark ? 0.75 : 0.5}
          fillOpacity={isDark ? 0.1 : 0.07}
          gridOpacity={isDark ? 0.06 : 0.08}
          cellRadius={0}
          clickPulse
          pulseSpeed={600}
        />
      </div>

      <div className="pointer-events-none relative z-10 flex flex-1 items-center justify-center px-4 py-8">
        <div
          className={cn(
            'pointer-events-auto w-full max-w-md rounded-3xl border p-6 shadow-xl backdrop-blur-md sm:p-8',
            'border-zinc-200/80 bg-white/85 shadow-brand/10',
            'dark:border-white/10 dark:bg-zinc-900/85 dark:shadow-black/40'
          )}
        >
          <div className="mb-6 text-center">
            <img
              src={spuLogo}
              alt="SPU"
              className="mx-auto mb-4 size-16 rounded-2xl bg-white object-contain p-1.5 shadow-md ring-1 ring-zinc-200/80 dark:ring-white/10"
            />
            <h1 className="m-0 text-2xl font-black tracking-tight text-zinc-900 dark:text-white">
              {mode === 'login' ? t('loginTitle') : t('forgotPasswordTitle')}
            </h1>
            <p className="m-0 mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {mode === 'login' ? t('loginLead') : t('forgotPasswordLead')}
            </p>
          </div>

          {mode === 'login' ? (
            <form
              className="flex flex-col gap-5"
              onSubmit={loginForm.handleSubmit((vals) => login.mutate(vals))}
            >
              <Field label={t('emailLabel')} error={loginForm.formState.errors.email?.message}>
                <AuthInput
                  icon={Mail}
                  type="email"
                  autoComplete="username"
                  placeholder="name@university.edu"
                  aria-invalid={!!loginForm.formState.errors.email}
                  {...loginForm.register('email')}
                />
              </Field>
              <Field label={t('passwordLabel')} error={loginForm.formState.errors.password?.message}>
                <AuthInput
                  icon={Lock}
                  showPasswordToggle
                  autoComplete="current-password"
                  placeholder="••••••••"
                  aria-invalid={!!loginForm.formState.errors.password}
                  {...loginForm.register('password')}
                />
              </Field>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={switchToForgot}
                  className="text-sm font-semibold text-brand hover:underline dark:text-brand-light"
                >
                  {t('loginForgotPassword')}
                </button>
              </div>
              <Button type="submit" disabled={login.isPending} size="lg" className="w-full py-3">
                {login.isPending ? t('loginSubmitting') : t('loginSubmit')}
              </Button>
            </form>
          ) : (
            <div className="flex flex-col gap-4">
              <Alert variant="info" className="text-sm">
                {t('forgotPasswordDocsHint')}
              </Alert>

              <form
                className="flex flex-col gap-4"
                onSubmit={forgotForm.handleSubmit((vals) => {
                  const uniInput = document.getElementById('uni-id-photo') as HTMLInputElement | null;
                  const nationalInput = document.getElementById(
                    'national-id-photo'
                  ) as HTMLInputElement | null;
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
                  submitReset.mutate(fd, {
                    onSuccess: () => {
                      toast.success(t('forgotPasswordSubmitted'));
                      forgotForm.reset();
                      if (uniInput) uniInput.value = '';
                      if (nationalInput) nationalInput.value = '';
                      setMode('login');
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
                <Field label={t('emailLabel')} error={forgotForm.formState.errors.email?.message}>
                  <AuthInput
                    icon={Mail}
                    type="email"
                    autoComplete="username"
                    placeholder="name@university.edu"
                    aria-invalid={!!forgotForm.formState.errors.email}
                    {...forgotForm.register('email')}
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

                <Field label={t('forgotPasswordNote')} error={forgotForm.formState.errors.note?.message}>
                  <Textarea
                    rows={3}
                    placeholder={t('forgotPasswordNotePlaceholder')}
                    {...forgotForm.register('note')}
                  />
                </Field>

                <Button
                  type="submit"
                  disabled={submitReset.isPending}
                  size="lg"
                  className="mt-1 w-full py-3"
                >
                  {submitReset.isPending ? t('forgotPasswordSubmitting') : t('forgotPasswordSubmit')}
                </Button>
              </form>

              <p className="m-0 text-center text-sm text-zinc-600 dark:text-zinc-400">
                {t('forgotPasswordBack')}{' '}
                <button
                  type="button"
                  onClick={switchToLogin}
                  className="font-bold text-brand hover:underline dark:text-brand-light"
                >
                  {t('navLogin')}
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
