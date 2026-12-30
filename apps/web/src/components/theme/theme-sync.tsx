'use client';

import { useLayoutEffect } from 'react';
import { applyTheme, getStoredTheme } from '@/lib/theme';

export function ThemeSync() {
  useLayoutEffect(() => {
    // Stored preference wins; otherwise stay on the dark-first default
    // instead of following the OS color scheme.
    applyTheme(getStoredTheme() ?? 'dark');
  }, []);

  return null;
}
