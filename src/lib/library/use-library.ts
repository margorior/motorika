"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n/client";
import { loadLibrary } from "./load";
import type { Library } from "./types";

/** Lädt die Übungsbibliothek der aktuellen Sprache (eigener Chunk, einmalig). */
export function useLibrary(): Library | null {
  const lang = useLang();
  const [state, setState] = useState<{ lang: string; lib: Library } | null>(null);
  useEffect(() => {
    let active = true;
    loadLibrary(lang).then((lib) => {
      if (active) setState({ lang, lib });
    });
    return () => {
      active = false;
    };
  }, [lang]);
  return state && state.lang === lang ? state.lib : null;
}
