'use client';

import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import {
  ChangeEmailForm,
  ChangePasswordForm,
} from '@/components/settings/credentials-forms';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';
import { formatDate } from '@/lib/format';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  const rows: Array<{ label: string; value: string | null | undefined }> = [
    { label: 'Alias', value: user?.alias },
    { label: 'Email', value: user?.email },
    { label: 'Telegram', value: user?.telegramChatId ? 'Vinculado' : 'No vinculado' },
    { label: 'Miembro desde', value: user?.createdAt ? formatDate(user.createdAt) : '-' },
  ];

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-[22px] font-semibold leading-tight text-ink">Ajustes</h1>
      <p className="mt-1 text-sm text-muted">Información de tu cuenta.</p>

      <section className="mt-4 overflow-hidden rounded-2xl border border-line bg-surface">
        <dl>
          {rows.map((row, index) => (
            <div
              key={row.label}
              className={`flex min-h-12 items-center justify-between gap-4 px-4 py-3 ${
                index > 0 ? 'border-t border-line' : ''
              }`}
            >
              <dt className="text-sm text-muted">{row.label}</dt>
              <dd className="truncate text-right text-sm font-medium text-ink">{row.value ?? '-'}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-4 space-y-4">
        <ChangeEmailForm />
        <ChangePasswordForm />
      </div>

      <Button
        variant="danger"
        className="mt-4 w-full sm:w-auto"
        onClick={() => void handleLogout()}
      >
        <LogOut className="h-4 w-4" />
        Cerrar sesión
      </Button>
    </div>
  );
}
