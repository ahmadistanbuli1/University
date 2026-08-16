import { ShieldQuestion } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ForgotPasswordRequestForm } from '../components/auth/ForgotPasswordRequestForm.js';
import { AuthPageShell } from '../components/auth/AuthPageShell.js';

export function ForgotPasswordPage() {
  const { t } = useTranslation('common');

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
      <ForgotPasswordRequestForm />
    </AuthPageShell>
  );
}
