import type { LucideIcon } from 'lucide-react';
import { forwardRef, type ReactNode } from 'react';
import { cn } from '../../lib/cn.js';
import { Select, type SelectProps } from '../ui/Select.js';

type AuthSelectProps = SelectProps & {
  icon: LucideIcon;
  children: ReactNode;
};

export const AuthSelect = forwardRef<HTMLSelectElement, AuthSelectProps>(function AuthSelect(
  { icon: Icon, className, children, ...props },
  ref
) {
  return (
    <div className="relative">
      <span
        className="pointer-events-none absolute inset-y-0 start-0 z-10 flex w-11 items-center justify-center text-zinc-400 dark:text-zinc-500"
        aria-hidden
      >
        <Icon className="size-[1.125rem]" strokeWidth={1.75} />
      </span>
      <Select ref={ref} className={cn('h-11 ps-11 text-[0.9375rem]', className)} {...props}>
        {children}
      </Select>
    </div>
  );
});
