import type { LucideIcon } from 'lucide-react';
import { Eye, EyeOff } from 'lucide-react';
import { forwardRef, useState, type InputHTMLAttributes } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '../../lib/cn.js';
import { Input } from '../ui/Input.js';

export type AuthInputProps = InputHTMLAttributes<HTMLInputElement> & {
  icon: LucideIcon;
  showPasswordToggle?: boolean;
};

export const AuthInput = forwardRef<HTMLInputElement, AuthInputProps>(function AuthInput(
  { icon: Icon, showPasswordToggle, className, type = 'text', ...props },
  ref
) {
  const { t } = useTranslation('common');
  const [visible, setVisible] = useState(false);
  const resolvedType = showPasswordToggle ? (visible ? 'text' : 'password') : type;

  return (
    <div className="relative">
      <span
        className="pointer-events-none absolute inset-y-0 start-0 flex w-11 items-center justify-center text-zinc-400 dark:text-zinc-500"
        aria-hidden
      >
        <Icon className="size-[1.125rem]" strokeWidth={1.75} />
      </span>
      <Input
        ref={ref}
        type={resolvedType}
        className={cn('h-11 ps-11 text-[0.9375rem]', showPasswordToggle && 'pe-11', className)}
        {...props}
      />
      {showPasswordToggle ? (
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setVisible((v) => !v)}
          className="absolute inset-y-0 end-0 flex w-11 items-center justify-center rounded-e-xl text-zinc-400 transition hover:text-brand dark:hover:text-brand-light"
          aria-label={visible ? t('hidePassword') : t('showPassword')}
        >
          {visible ? (
            <EyeOff className="size-[1.125rem]" strokeWidth={1.75} aria-hidden />
          ) : (
            <Eye className="size-[1.125rem]" strokeWidth={1.75} aria-hidden />
          )}
        </button>
      ) : null}
    </div>
  );
});
