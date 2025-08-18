import React, { createContext, useContext, useMemo } from 'react';
import { en } from './locales/en';
import { es } from './locales/es';
import { fr } from './locales/fr';
import { de } from './locales/de';
import { ja } from './locales/ja';
import { no } from './locales/no';

export type LocaleKey = 'en' | 'es' | 'fr' | 'de' | 'ja' | 'no';

const dictionaries: Record<LocaleKey, any> = { en, es, fr, de, ja, no };

const I18nContext = createContext<{ t: any; locale: LocaleKey }>({ t: en, locale: 'en' });

export function I18nProvider({ locale, children }: { locale: LocaleKey; children: React.ReactNode }) {
  const t = useMemo(() => dictionaries[locale] || en, [locale]);
  return <I18nContext.Provider value={{ t, locale }}>{children}</I18nContext.Provider>;
}

export function useT() {
  return useContext(I18nContext).t as typeof en;
}


