'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Handshake,
  Landmark,
  LayoutGrid,
  LogOut,
  ReceiptText,
  SlidersHorizontal,
  type LucideIcon,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/cn';
import { ThemeToggle } from '@/components/ui/theme-toggle';

const NAV_ITEMS: Array<{
  href: string;
  label: string;
  icon: LucideIcon;
}> = [
  { href: '/dashboard', label: 'Resumen', icon: LayoutGrid },
  { href: '/accounts', label: 'Cuentas', icon: Landmark },
  { href: '/transactions', label: 'Movimientos', icon: ReceiptText },
  { href: '/loans', label: 'Préstamos', icon: Handshake },
  { href: '/settings', label: 'Ajustes', icon: SlidersHorizontal },
];

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-500 text-base font-bold text-emerald-950">
        F
      </div>
      <div className="leading-tight">
        <p className="text-[15px] font-semibold text-ink">Finanzas</p>
        <p className="text-[11px] text-muted">Gestor personal</p>
      </div>
    </div>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const initial = (user?.alias ?? user?.email ?? '?').charAt(0).toUpperCase();

  return (
    <div className="min-h-dvh bg-app lg:flex">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-line bg-surface p-4 lg:flex">
        <div className="mb-8 flex items-center justify-between px-1">
          <Logo />
          <ThemeToggle />
        </div>

        <nav className="flex-1 space-y-1" aria-label="Principal">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors',
                  active
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                    : 'text-muted hover:bg-surface-2 hover:text-ink',
                )}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="rounded-2xl bg-surface-2 p-3">
          <p className="truncate text-sm font-medium text-ink">{user?.alias}</p>
          <p className="truncate text-xs text-muted">{user?.email}</p>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="mt-2 flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-xl px-2 text-sm font-medium text-muted transition hover:bg-surface hover:text-ink"
          >
            <LogOut className="h-4 w-4" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar: one slim row; navigation lives at the bottom. */}
        <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-surface px-4 lg:hidden">
          <Logo />
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/settings"
              aria-label="Ajustes de cuenta"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-500 text-sm font-bold text-emerald-950"
            >
              {initial}
            </Link>
          </div>
        </header>

        <main className="w-full flex-1 px-4 pb-28 pt-5 lg:p-8 lg:pb-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>

      {/* Mobile bottom navigation: thumb-first, always visible. */}
      <nav
        aria-label="Principal"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        <div className="grid grid-cols-5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
                  active ? 'text-emerald-600 dark:text-emerald-400' : 'text-muted',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'h-1 w-6 rounded-full',
                    active ? 'bg-emerald-500' : 'bg-transparent',
                  )}
                />
                <Icon className="h-[22px] w-[22px]" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
