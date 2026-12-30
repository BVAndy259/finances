'use client';

import { TRANSACTION_TYPES } from '@expense-tracker/shared';
import {
  ArrowLeftRight,
  ChevronDown,
  SlidersHorizontal,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { cn } from '@/lib/cn';
import { MovementForm } from '@/components/transactions/movement-form';
import { TransferForm } from '@/components/transactions/transfer-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { Select } from '@/components/ui/select';
import { getErrorMessage } from '@/lib/api-client';
import {
  formatCurrency,
  formatDate,
  transactionLabel,
} from '@/lib/format';
import { useAccounts } from '@/lib/queries/use-accounts';
import {
  useCreateExpense,
  useCreateIncome,
  useCreateTransfer,
  useTransactions,
} from '@/lib/queries/use-transactions';
import type {
  MoneyMovementInput,
  TransactionFilters,
  TransferInput,
} from '@/lib/types';

const PAGE_SIZE = 10;

const INCOME_TYPES = new Set([
  'INGRESO',
  'INGRESO_COBRO',
  'TRANSFERENCIA_ENTRADA',
]);

type FormKind = 'expense' | 'income' | 'transfer' | null;

const FORM_TITLES: Record<Exclude<FormKind, null>, string> = {
  expense: 'Registrar gasto',
  income: 'Registrar ingreso',
  transfer: 'Transferir entre cuentas',
};

export default function TransactionsPage() {
  const [accountId, setAccountId] = useState('');
  const [type, setType] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const [formKind, setFormKind] = useState<FormKind>(null);
  const [showFilters, setShowFilters] = useState(false);

  const filters = useMemo<TransactionFilters>(
    () => ({
      accountId: accountId || undefined,
      type: type || undefined,
      from: from ? new Date(`${from}T00:00:00`).toISOString() : undefined,
      to: to ? new Date(`${to}T23:59:59.999`).toISOString() : undefined,
      page,
      limit: PAGE_SIZE,
    }),
    [accountId, type, from, to, page],
  );

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useTransactions(filters);
  const { data: accounts } = useAccounts();
  const accountsList = useMemo(() => accounts ?? [], [accounts]);

  const createExpense = useCreateExpense();
  const createIncome = useCreateIncome();
  const createTransfer = useCreateTransfer();

  const accountNames = useMemo(
    () =>
      new Map(
        accountsList
          .filter((account) => account.id)
          .map((account) => [account.id as string, account.name]),
      ),
    [accountsList],
  );

  const accountCurrencies = useMemo(
    () =>
      new Map(
        accountsList
          .filter((account) => account.id)
          .map((account) => [account.id as string, account.currency]),
      ),
    [accountsList],
  );

  const isSaving =
    createExpense.isPending ||
    createIncome.isPending ||
    createTransfer.isPending;

  const resetFilters = () => {
    setAccountId('');
    setType('');
    setFrom('');
    setTo('');
    setPage(1);
  };

  const closeForm = () => {
    if (!isSaving) {
      setFormKind(null);
    }
  };

  const submitMovement = async (input: MoneyMovementInput) => {
    if (formKind === 'expense') {
      await createExpense.mutateAsync(input);
    } else {
      await createIncome.mutateAsync(input);
    }
    setFormKind(null);
  };

  const submitTransfer = async (input: TransferInput) => {
    await createTransfer.mutateAsync(input);
    setFormKind(null);
  };

  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const activeFilterCount = [accountId, type, from, to].filter(Boolean).length;

  const quickFilters: Array<{ label: string; value: string }> = [
    { label: 'Todos', value: '' },
    { label: 'Ingresos', value: 'INGRESO' },
    { label: 'Egresos', value: 'EGRESO' },
  ];

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-[22px] font-semibold leading-tight text-ink">Movimientos</h1>
        <p className="mt-1 text-sm text-muted">
          Gastos, ingresos y transferencias.
        </p>
      </header>

      <div className="grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
        <Button
          size="compact"
          onClick={() => setFormKind('expense')}
          disabled={accountsList.length === 0}
        >
          <TrendingDown className="h-4 w-4 shrink-0" />
          Gasto
        </Button>
        <Button
          variant="secondary"
          size="compact"
          onClick={() => setFormKind('income')}
          disabled={accountsList.length === 0}
        >
          <TrendingUp className="h-4 w-4 shrink-0" />
          Ingreso
        </Button>
        <Button
          variant="secondary"
          size="compact"
          onClick={() => setFormKind('transfer')}
          disabled={accountsList.length < 2}
        >
          <ArrowLeftRight className="h-4 w-4 shrink-0" />
          Transferir
        </Button>
      </div>

      {accountsList.length === 0 && (
        <p className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
          Necesitas al menos una cuenta para registrar movimientos.{' '}
          <Link href="/accounts" className="font-medium underline">
            Crea una cuenta
          </Link>
          .
        </p>
      )}

      <div className="flex items-center gap-2">
        <div className="no-scrollbar flex flex-1 gap-2 overflow-x-auto" role="group" aria-label="Filtro rápido por tipo">
          {quickFilters.map((filter) => (
            <button
              key={filter.value || 'all'}
              type="button"
              onClick={() => {
                setType(filter.value);
                setPage(1);
              }}
              aria-pressed={type === filter.value}
              className={cn(
                'min-h-11 shrink-0 cursor-pointer rounded-full border px-4 text-sm font-medium transition-colors',
                type === filter.value
                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400'
                  : 'border-line bg-surface text-muted hover:text-ink',
              )}
            >
              {filter.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setShowFilters((value) => !value)}
          aria-expanded={showFilters}
          className="flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface px-4 text-sm font-medium text-muted transition hover:text-ink"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filtros
          {activeFilterCount > 0 && (
            <span className="grid h-5 w-5 place-items-center rounded-full bg-emerald-500 text-[11px] font-bold text-emerald-950">
              {activeFilterCount}
            </span>
          )}
          <ChevronDown className={cn('h-4 w-4 transition-transform', showFilters && 'rotate-180')} />
        </button>
      </div>

      <section
        className={cn(
          'rounded-2xl border border-line bg-surface p-4',
          !showFilters && 'hidden',
        )}
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          <div>
            <label
              htmlFor="filter-account"
              className="mb-1.5 block text-[13px] font-medium text-muted"
            >
              Cuenta
            </label>
            <Select
              id="filter-account"
              value={accountId}
              onChange={(event) => {
                setAccountId(event.target.value);
                setPage(1);
              }}
            >
              <option value="">Todas las cuentas</option>
              {accountsList.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label
              htmlFor="filter-type"
              className="mb-1.5 block text-[13px] font-medium text-muted"
            >
              Tipo
            </label>
            <Select
              id="filter-type"
              value={type}
              onChange={(event) => {
                setType(event.target.value);
                setPage(1);
              }}
            >
              <option value="">Todos los tipos</option>
              {TRANSACTION_TYPES.map((transactionType) => (
                <option key={transactionType} value={transactionType}>
                  {transactionLabel(transactionType)}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <label
              htmlFor="filter-from"
              className="mb-1.5 block text-[13px] font-medium text-muted"
            >
              Desde
            </label>
            <Input
              id="filter-from"
              type="date"
              value={from}
              onChange={(event) => {
                setFrom(event.target.value);
                setPage(1);
              }}
            />
          </div>

          <div>
            <label
              htmlFor="filter-to"
              className="mb-1.5 block text-[13px] font-medium text-muted"
            >
              Hasta
            </label>
            <Input
              id="filter-to"
              type="date"
              value={to}
              onChange={(event) => {
                setTo(event.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex items-end">
            <Button
              variant="secondary"
              className="w-full"
              onClick={resetFilters}
            >
              Limpiar filtros
            </Button>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-14 rounded-xl bg-surface-2 motion-safe:animate-pulse"
              />
            ))}
          </div>
        ) : isError || !data ? (
          <div>
            <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">
              No se pudieron cargar las transacciones
            </p>
            <p className="mt-1 text-sm text-rose-700 dark:text-rose-300">
              {getErrorMessage(error)}
            </p>
            <Button
              variant="secondary"
              className="mt-3"
              onClick={() => void refetch()}
            >
              Reintentar
            </Button>
          </div>
        ) : data.items.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted">
            No hay transacciones para los filtros seleccionados.
          </p>
        ) : (
          <>
            <ul className="divide-y divide-line">
              {data.items.map((transaction) => {
                const positive = INCOME_TYPES.has(
                  transaction.transactionType,
                );
                const isTransfer =
                  transaction.transactionType.includes('TRANSFERENCIA');

                return (
                  <li
                    key={transaction.id}
                    className="flex items-center gap-3 py-3"
                  >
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
                      {isTransfer ? (
                        <ArrowLeftRight className="h-4 w-4" />
                      ) : positive ? (
                        <TrendingUp className="h-4 w-4" />
                      ) : (
                        <TrendingDown className="h-4 w-4" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-ink">
                        {transaction.description}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {transactionLabel(transaction.transactionType)} ·{' '}
                        {accountNames.get(transaction.accountId) ?? 'Cuenta'} ·{' '}
                        {formatDate(transaction.transactionDate)}
                        {transaction.location
                          ? ` · ${transaction.location}`
                          : ''}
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
                      {formatCurrency(
                        transaction.amount,
                        accountCurrencies.get(transaction.accountId) ?? 'PEN',
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-2 flex items-center justify-between gap-3 border-t border-line pt-4">
              <p className="text-xs tabular-nums text-muted">
                {total} {total === 1 ? 'movimiento' : 'movimientos'}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="compact"
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                >
                  Anterior
                </Button>
                <span className="min-w-14 text-center text-sm tabular-nums text-muted">
                  {page}/{totalPages}
                </span>
                <Button
                  variant="secondary"
                  size="compact"
                  disabled={page >= totalPages}
                  onClick={() => setPage((current) => current + 1)}
                >
                  Siguiente
                </Button>
              </div>
            </div>
          </>
        )}
      </section>

      <Modal
        open={formKind !== null}
        title={formKind ? FORM_TITLES[formKind] : ''}
        onClose={closeForm}
      >
        {formKind === 'transfer' ? (
          <TransferForm
            accounts={accountsList}
            onSubmit={submitTransfer}
            onCancel={closeForm}
          />
        ) : formKind ? (
          <MovementForm
            key={formKind}
            kind={formKind}
            accounts={accountsList}
            onSubmit={submitMovement}
            onCancel={closeForm}
          />
        ) : null}
      </Modal>
    </div>
  );
}
