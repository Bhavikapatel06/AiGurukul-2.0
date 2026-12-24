'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export type AppLanguage = 'en' | 'hi' | 'gu';

export const APP_LANGUAGE_STORAGE_KEY = 'aigurukul_language_v1';
export const QUIZ_LANGUAGE_LEGACY_KEY = 'aigurukul_quiz_language_v1';

export function normalizeAppLanguage(val: unknown): AppLanguage {
  if (val === 'hi' || val === 'gu' || val === 'en') return val;
  return 'en';
}

export function getStoredLanguage(): AppLanguage {
  if (typeof window === 'undefined') return 'en';
  try {
    const primary = window.localStorage.getItem(APP_LANGUAGE_STORAGE_KEY);
    if (primary === 'en' || primary === 'hi' || primary === 'gu') return primary;
    const legacy = window.localStorage.getItem(QUIZ_LANGUAGE_LEGACY_KEY);
    if (legacy === 'en' || legacy === 'hi' || legacy === 'gu') return legacy;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export function applyDocumentLanguage(lang: AppLanguage): void {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(APP_LANGUAGE_STORAGE_KEY, lang);
      window.localStorage.setItem(QUIZ_LANGUAGE_LEGACY_KEY, lang);
    } catch {
      // ignore storage quota errors
    }
    window.dispatchEvent(new CustomEvent<AppLanguage>('aigurukul_language_change', { detail: lang }));
  }
}

interface LanguageContextValue {
  lang: AppLanguage;
  setLang: (next: AppLanguage) => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>('en');

  useEffect(() => {
    const initial = getStoredLanguage();
    setLangState(initial);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = initial;
      document.documentElement.setAttribute('data-lang', initial);
    }

    const handleCustom = (e: Event) => {
      const next = normalizeAppLanguage((e as CustomEvent<AppLanguage>).detail);
      setLangState(next);
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === APP_LANGUAGE_STORAGE_KEY || e.key === QUIZ_LANGUAGE_LEGACY_KEY) {
        const next = normalizeAppLanguage(e.newValue);
        setLangState(next);
        if (typeof document !== 'undefined') {
          document.documentElement.lang = next;
          document.documentElement.setAttribute('data-lang', next);
        }
      }
    };

    window.addEventListener('aigurukul_language_change', handleCustom);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener('aigurukul_language_change', handleCustom);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const setLang = useCallback((next: AppLanguage) => {
    const safe = normalizeAppLanguage(next);
    applyDocumentLanguage(safe);
    setLangState(safe);
  }, []);

  return (
    <LanguageContext.Provider value={{ lang, setLang }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
