'use client';

import { useEffect, useState } from 'react';

export type ThemeMode = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'aigurukul_theme_v1';

export function getStoredTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function applyTheme(mode: ThemeMode): void {
  if (typeof document !== 'undefined') {
    if (mode === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      // ignore storage quota errors
    }
    window.dispatchEvent(new CustomEvent<ThemeMode>('aigurukul_theme_change', { detail: mode }));
  }
}

export function useThemeMode(): [ThemeMode, (next?: ThemeMode) => void] {
  const [theme, setTheme] = useState<ThemeMode>('light');

  useEffect(() => {
    const sync = () => {
      const attr = document.documentElement.getAttribute('data-theme');
      setTheme(attr === 'dark' || getStoredTheme() === 'dark' ? 'dark' : 'light');
    };
    sync();

    const handleCustom = (e: Event) => {
      const detail = (e as CustomEvent<ThemeMode>).detail;
      if (detail === 'dark' || detail === 'light') {
        setTheme(detail);
      } else {
        sync();
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY) {
        const next: ThemeMode = e.newValue === 'dark' ? 'dark' : 'light';
        if (next === 'dark') {
          document.documentElement.setAttribute('data-theme', 'dark');
        } else {
          document.documentElement.removeAttribute('data-theme');
        }
        setTheme(next);
      }
    };

    window.addEventListener('aigurukul_theme_change', handleCustom);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('aigurukul_theme_change', handleCustom);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const toggleTheme = (explicit?: ThemeMode) => {
    const next: ThemeMode = explicit ?? (theme === 'dark' ? 'light' : 'dark');
    applyTheme(next);
    setTheme(next);
  };

  return [theme, toggleTheme];
}
