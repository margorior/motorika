"use client";

import { useEffect, useState } from "react";
import { getProfile, normalizeProfile } from "@/lib/data/profiles";
import type { ChildProfile, Session } from "@/lib/engine";
import type { Locale } from "@/lib/i18n";

// Vorbelegung der Werkzeuge aus einem Kinderprofil (?profil=<id> bzw.
// ?profil=current) und aus der vorgeschlagenen Stunde (?src=session).

export const CURRENT_PROFILE_KEY = "motorika-current-profile";
export const CURRENT_SESSION_KEY = "motorika-current-session";

/** Profil als Quelle: gespeichert (id) oder nur im aktuellen Tab (id = null). */
export type ProfileSource = { id: string | null; profile: ChildProfile } | null;

export type ToolSources = {
  status: "loading" | "ready";
  profile: ProfileSource;
  session: Session | null;
};

function readStorage(key: string): unknown {
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as unknown) : null;
  } catch {
    return null;
  }
}

/** Minimale Prüfung einer gespeicherten Stunde (Struktur der Engine). */
function asSession(v: unknown, lang: Locale): Session | null {
  if (!v || typeof v !== "object") return null;
  const s = v as Partial<Session>;
  if (s.version !== 1 || s.lang !== lang || !Array.isArray(s.phases) || !s.homework || typeof s.themeId !== "string") {
    return null;
  }
  return s as Session;
}

async function loadSources(profil: string, src: string, lang: Locale) {
  let profile: ProfileSource = null;
  if (profil === "current") {
    const raw = readStorage(CURRENT_PROFILE_KEY);
    if (raw) profile = { id: null, profile: normalizeProfile(raw) };
  } else if (profil) {
    const saved = await getProfile(profil);
    if (saved) profile = { id: saved.id, profile: saved.profile };
  }
  const session = src === "session" ? asSession(readStorage(CURRENT_SESSION_KEY), lang) : null;
  return { profile, session };
}

export function useToolSources(profil: string, src: string, lang: Locale): ToolSources {
  const key = `${profil}|${src}|${lang}`;
  const needed = Boolean(profil) || src === "session";
  const [state, setState] = useState<{ key: string; profile: ProfileSource; session: Session | null } | null>(null);

  useEffect(() => {
    if (!needed) return;
    let active = true;
    loadSources(profil, src, lang).then((res) => {
      if (active) setState({ key, ...res });
    });
    return () => {
      active = false;
    };
  }, [key, needed, profil, src, lang]);

  if (!needed) return { status: "ready", profile: null, session: null };
  if (!state || state.key !== key) return { status: "loading", profile: null, session: null };
  return { status: "ready", profile: state.profile, session: state.session };
}
