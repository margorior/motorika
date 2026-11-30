"use client";

import { useEffect, useState } from "react";
import { getGeneration } from "@/lib/data/account";
import { getSupabase } from "@/lib/supabase/client";
import type { GenerationKind, GenerationRow } from "@/lib/supabase/types";

export type SavedGeneration =
  | { status: "none"; row: null }
  | { status: "loading"; row: null }
  | { status: "missing"; row: null }
  | { status: "ready"; row: GenerationRow };

const UUID = /^[0-9a-f-]{36}$/i;

/** Lädt einen gespeicherten Eintrag (?from=… bzw. ?id=…) der angemeldeten Person. */
export function useSavedGeneration(id: string, kind?: GenerationKind): SavedGeneration {
  const valid = UUID.test(id) && getSupabase() !== null;
  const [result, setResult] = useState<{ id: string; row: GenerationRow | null } | null>(null);

  useEffect(() => {
    if (!valid) return;
    let active = true;
    getGeneration(id, kind).then((row) => {
      if (active) setResult({ id, row });
    });
    return () => {
      active = false;
    };
  }, [id, kind, valid]);

  if (!valid) return { status: "none", row: null };
  if (!result || result.id !== id) return { status: "loading", row: null };
  return result.row ? { status: "ready", row: result.row } : { status: "missing", row: null };
}
