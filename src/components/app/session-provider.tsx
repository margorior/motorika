"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { IS_DEMO } from "@/lib/config";
import { useLang } from "@/lib/i18n/client";
import { getSupabase } from "@/lib/supabase/client";
import type { Profile } from "@/lib/supabase/types";

export type SessionState =
  | { mode: "loading" }
  | { mode: "demo" }
  | { mode: "anonymous" }
  | { mode: "user"; userId: string; email: string; profile: Profile | null; profileLoaded: boolean };

type Ctx = { state: SessionState; refreshProfile: () => void };

const SessionContext = createContext<Ctx>({ state: { mode: "loading" }, refreshProfile: () => {} });

type AuthUser = { id: string; email: string } | null;

/**
 * Hält die Supabase-Sitzung im Browser (Demo-Modus ohne Supabase).
 * Sicherheit entsteht NICHT hier, sondern durch RLS in der Datenbank.
 */
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | undefined>(IS_DEMO ? null : undefined);
  const [profile, setProfile] = useState<{ userId: string; data: Profile | null } | null>(null);
  const [profileVersion, setProfileVersion] = useState(0);

  // Sitzung laden und Änderungen (Login, Logout, Token-Refresh) verfolgen.
  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      const u = data.session?.user;
      setUser(u ? { id: u.id, email: u.email ?? "" } : null);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user;
      setUser(u ? { id: u.id, email: u.email ?? "" } : null);
    });
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // Profil der angemeldeten Person (RLS: nur das eigene).
  const userId = user?.id;
  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase || !userId) return;
    let active = true;
    supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle<Profile>()
      .then(({ data }) => {
        if (active) setProfile({ userId, data: data ?? null });
      });
    return () => {
      active = false;
    };
  }, [userId, profileVersion]);

  // Sprache der Oberfläche im Profil merken (Spaltenrecht UPDATE(locale), RLS: eigenes Profil).
  const lang = useLang();
  useEffect(() => {
    const supabase = getSupabase();
    const data = profile?.data;
    if (!supabase || !data || data.locale === lang) return;
    void supabase.from("profiles").update({ locale: lang }).eq("id", data.id);
  }, [profile, lang]);

  const refreshProfile = useCallback(() => setProfileVersion((v) => v + 1), []);

  const state: SessionState = useMemo(() => {
    if (IS_DEMO) return { mode: "demo" };
    if (user === undefined) return { mode: "loading" };
    if (user === null) return { mode: "anonymous" };
    const loaded = profile?.userId === user.id;
    return {
      mode: "user",
      userId: user.id,
      email: user.email,
      profile: loaded ? profile.data : null,
      profileLoaded: loaded,
    };
  }, [user, profile]);

  const value = useMemo(() => ({ state, refreshProfile }), [state, refreshProfile]);
  return <SessionContext value={value}>{children}</SessionContext>;
}

export function useSession() {
  return useContext(SessionContext);
}
