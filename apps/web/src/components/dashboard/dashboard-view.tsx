'use client';

import {
  ArrowLeftRight,
  HandCoins,
  Landmark,
  RefreshCw,
  Scale,
  TrendingDown,
  TrendingUp,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';
import { cn } from '@/lib/cn';
import { getErrorMessage } from '@/lib/api-client';
import {
  formatCurrency,
  formatDate,
  formatMonth,
  loanStatusLabel,
  transactionLabel,
} from '@/lib/format';
import { useDashboardSummary } from '@/lib/queries/use-dashboard-summary';
import { Button } from '@/components/ui/button';

const INCOME_TYPES = new Set([
  'INGRESO',
  'INGRESO_COBRO',
  'TRANSFERENCIA_ENTRADA',
]);

interface StatProps {
  label: string;
  value: string;
  icon: LucideIcon;
  iconClassName: string;
  valueClassName?: string;
}

function StatCard({ label, value, icon: Icon, iconClassName, valueClassName }: StatProps) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex items-center gap-2.5">
        <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-full', iconClassName)}>
          <Icon className="h-4 w-4" />
        </span>
        <p className="truncate text-xs font-medium text-muted">{label}</p>
      </div>
      <p className={cn('mt-3 truncate text-xl font-semibold tabular-nums text-ink', valueClassName)}>
        {value}
      </p>
    </div>
  );
}

function SectionCard({
  title,
  actionLabel,
  actionHref,
  children,
}: {
  title: string;
  actionLabel?: string;
  actionHref?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
        {actionLabel && actionHref && (
          <Link
            href={actionHref}
            className="flex min-h-11 items-center text-sm font-medium text-emerald-600 dark:text-emerald-400"
          >
            {actionLabel}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-56 rounded-lg bg-surface-2 motion-safe:animate-pulse" />
      <div className="h-36 rounded-2xl border border-line bg-surface motion-safe:animate-pulse" />
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-24 rounded-2xl border border-line bg-surface motion-safe:animate-pulse"
          />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="h-64 rounded-2xl border border-line bg-surface motion-safe:animate-pulse" />
        <div className="h-64 rounded-2xl border border-line bg-surface motion-safe:animate-pulse" />
      </div>
    </div>
  );
}

export function DashboardView() {
  const { user } = useAuth();
  const { data, isLoading, isError, error, refetch } = useDashboardSummary();

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-5">
        <h2 className="text-sm font-semibold text-rose-700 dark:text-rose-300">
          No se pudo cargar el resumen
        </h2>
        <p className="mt-1 text-sm text-rose-700 dark:text-rose-300">{getErrorMessage(error)}</p>
        <Button variant="secondary" className="mt-4" onClick={() => void refetch()}>
          Reintentar
        </Button>
      </div>
    );
  }

  const netNumber = Number(data.net);
  const netPositive = netNumber >= 0;

  return (
    <div className="space-y-4">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Hola, {user?.alias}</p>
          <h1 className="text-[22px] font-semibold capitalize leading-tight text-ink">
            {formatMonth(data.month)}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => void refetch()}
          aria-label="Actualizar resumen"
          className="grid h-11 w-11 shrink-0 cursor-pointer place-items-center rounded-full border border-line bg-surface text-muted transition hover:text-ink"
        >
          <RefreshCw className="h-5 w-5" />
        </button>
      </header>

      {/* Hero: total balance first, everything else is secondary. */}
      <section className="rounded-3xl border border-line bg-surface p-5">
        <p className="text-sm font-medium text-muted">Saldo total</p>
        <p className="mt-1 text-[32px] font-semibold leading-tight tabular-nums text-ink">
          {formatCurrency(data.totalBalance)}
        </p>
        <p
          className={cn(
            'mt-3 inline-flex rounded-full px-3 py-1 text-sm font-medium tabular-nums',
            netPositive
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
              : 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
          )}
        >
          {netPositive ? '+' : ''}
          {formatCurrency(data.net)} este mes
        </p>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Resumen del mes">
        <StatCard
          label="Ingresos"
          value={formatCurrency(data.income)}
          icon={TrendingUp}
          iconClassName="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
        />
        <StatCard
          label="Egresos"
          value={formatCurrency(data.expense)}
          icon={TrendingDown}
          iconClassName="bg-rose-500/15 text-rose-600 dark:text-rose-400"
        />
        <StatCard
          label="Balance"
          value={formatCurrency(data.net)}
          icon={Scale}
          iconClassName="bg-surface-2 text-muted"
          valueClassName={netPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}
        />
        <StatCard
          label="Por cobrar"
          value={formatCurrency(data.loans.total)}
          icon={HandCoins}
          iconClassName="bg-amber-500/15 text-amber-600 dark:text-amber-400"
        />
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title="Últimas transacciones" actionLabel="Ver todas" actionHref="/transactions">
          {data.recentTransactions.length === 0 ? (
            <p className="py-6 text-sm text-muted">Aún no tienes transacciones registradas.</p>
          ) : (
            <ul className="divide-y divide-line">
              {data.recentTransactions.map((transaction) => {
                const positive = INCOME_TYPES.has(transaction.transactionType);
                const isTransfer = transaction.transactionType.includes('TRANSFERENCIA');
                const Icon = isTransfer ? ArrowLeftRight : positive ? TrendingUp : TrendingDown;

                return (
                  <li key={transaction.id} className="flex items-center gap-3 py-3">
                    <span
                      className={cn(
                        'grid h-10 w-10 shrink-0 place-items-center rounded-full',
                        isTransfer
                          ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
                          : positive
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">{transaction.description}</p>
                      <p className="truncate text-xs text-muted">
                        {transactionLabel(transaction.transactionType)} · {formatDate(transaction.transactionDate)}
                      </p>
                    </div>
                    <span
                      className={cn(
                        'shrink-0 text-sm font-semibold tabular-nums',
                        isTransfer
                          ? 'text-sky-600 dark:text-sky-400'
                          : positive
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400',
                      )}
                    >
                      {positive ? '+' : '-'}
                      {formatCurrency(transaction.amount)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </SectionCard>

        <div className="space-y-4">
          <SectionCard title="Cuentas" actionLabel="Administrar" actionHref="/accounts">
            {data.accounts.length === 0 ? (
              <p className="py-6 text-sm text-muted">No tienes cuentas aún.</p>
            ) : (
              <ul className="divide-y divide-line">
                {data.accounts.map((account) => (
                  <li key={account.id} className="flex items-center gap-3 py-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-surface-2 text-muted">
                      <Landmark className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">
                      {account.name}
                    </span>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-ink">
                      {formatCurrency(account.balance, account.currency)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>

          <SectionCard title="Préstamos pendientes" actionLabel="Ver préstamos" actionHref="/loans">
            <p className="mb-1 text-xs text-muted">
              {data.loans.count} {data.loans.count === 1 ? 'activo' : 'activos'}
            </p>
            {data.loans.items.length === 0 ? (
              <p className="py-4 text-sm text-muted">No tienes préstamos pendientes.</p>
            ) : (
              <ul className="divide-y divide-line">
                {data.loans.items.map((loan) => (
                  <li key={loan.id} className="flex items-center gap-3 py-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
                      <HandCoins className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">{loan.debtorName}</p>
                      <p className="truncate text-xs text-muted">
                        {loan.description?.trim() ? loan.description : 'Sin motivo'} ·{' '}
                        {loanStatusLabel(loan.status)}
                        {loan.dueDate ? ` · vence ${loan.dueDate}` : ''}
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold tabular-nums text-amber-600 dark:text-amber-400">
                      {formatCurrency(loan.remainingAmount)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
