import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../api-client';
import type { DashboardSummary } from '../types';

const MONTH_CHECK_INTERVAL_MS = 60_000;

function currentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function useDashboardSummary(month?: string) {
  const [currentMonth, setCurrentMonth] = useState(currentMonthKey);

  useEffect(() => {
    if (month) {
      return;
    }

    const interval = window.setInterval(() => {
      const nextMonth = currentMonthKey();
      setCurrentMonth((previous) => (previous === nextMonth ? previous : nextMonth));
    }, MONTH_CHECK_INTERVAL_MS);

    return () => window.clearInterval(interval);
  }, [month]);

  const effectiveMonth = month ?? currentMonth;

  return useQuery({
    queryKey: ['dashboard-summary', effectiveMonth],
    queryFn: () =>
      apiFetch<DashboardSummary>(
        `/dashboard/summary?month=${encodeURIComponent(effectiveMonth)}`,
      ),
  });
}
