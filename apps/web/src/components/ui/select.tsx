import { forwardRef, type SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement>
>(function Select({ className, children, ...props }, ref) {
  return (
    <select
      ref={ref}
      className={cn(
        'h-12 w-full rounded-xl border border-line bg-surface px-4 text-base text-ink outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 disabled:bg-surface-2 disabled:opacity-60 [&>option]:bg-surface',
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
});
