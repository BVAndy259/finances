import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'default' | 'compact' | 'icon';

const VARIANTS: Record<Variant, string> = {
  primary:
    'bg-emerald-600 text-white hover:bg-emerald-500 focus-visible:outline-emerald-500 dark:bg-emerald-500 dark:text-emerald-950 dark:hover:bg-emerald-400',
  secondary:
    'border border-line bg-surface text-ink hover:bg-surface-2 focus-visible:outline-emerald-500',
  ghost:
    'text-muted hover:bg-surface-2 hover:text-ink focus-visible:outline-emerald-500',
  danger:
    'bg-rose-600 text-white hover:bg-rose-500 focus-visible:outline-rose-500 dark:bg-rose-500 dark:hover:bg-rose-400',
};

const SIZES: Record<Size, string> = {
  // min-h-12 = 48px touch target, comfortable on low-end phones.
  default: 'min-h-12 px-5 text-[15px]',
  compact: 'min-h-12 px-2 text-sm',
  icon: 'min-h-12 w-12 px-0',
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({
  className,
  variant = 'primary',
  size = 'default',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        'inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60',
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    />
  );
}
