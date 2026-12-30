import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement>
>(function Input({ className, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn(
        // h-12 + text-base: 48px tall, and 16px text avoids the
        // auto-zoom some mobile browsers apply to smaller inputs.
        'h-12 w-full rounded-xl border border-line bg-surface px-4 text-base text-ink outline-none transition placeholder:text-muted focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 disabled:bg-surface-2 disabled:opacity-60',
        className,
      )}
      {...props}
    />
  );
});
