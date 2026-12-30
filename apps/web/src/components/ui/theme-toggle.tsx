'use client';

import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/cn';
import { getResolvedTheme, setTheme } from '@/lib/theme';

export function ThemeToggle({ className }: { className?: string }) {
  const toggle = () => {
    setTheme(getResolvedTheme() === 'dark' ? 'light' : 'dark');
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Cambiar tema"
      title="Cambiar tema"
      className={cn(
        'inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500',
        className,
      )}
    >
      <Moon className="h-5 w-5 dark:hidden" />
      <Sun className="hidden h-5 w-5 dark:block" />
    </button>
  );
}
