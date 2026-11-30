"use client";

import { createContext, useContext } from "react";
import { defaultLocale, getDictionary, type Dictionary, type Locale } from "./index";

// Sprache der aktuellen Seite für Client-Komponenten (gesetzt im Layout /[lang]).
const LocaleContext = createContext<Locale>(defaultLocale);

export function I18nProvider({ lang, children }: { lang: Locale; children: React.ReactNode }) {
  return <LocaleContext value={lang}>{children}</LocaleContext>;
}

export function useLang(): Locale {
  return useContext(LocaleContext);
}

export function useT(): Dictionary {
  return getDictionary(useContext(LocaleContext));
}
