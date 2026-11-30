"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { t } from "@/lib/i18n";
import { AppShell } from "./app-shell";
import { useSession } from "./session-provider";

/**
 * Clientseitige Zugangskontrolle für /app: ohne Sitzung → /login/.
 * Das ist nur Komfort – geschützt werden die Daten durch RLS in Supabase.
 */
export function AppGate({ children }: { children: React.ReactNode }) {
  const { state } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (state.mode === "anonymous") {
      router.replace(`/login/?next=${encodeURIComponent(pathname)}`);
    }
  }, [state.mode, router, pathname]);

  if (state.mode === "loading" || state.mode === "anonymous") {
    return (
      <div className="flex flex-1 items-center justify-center p-10" role="status">
        <LoaderCircle aria-hidden className="size-6 animate-spin text-primary" />
        <span className="ml-3 text-muted">{t.auth.checking}</span>
      </div>
    );
  }

  return (
    <AppShell demo={state.mode === "demo"} email={state.mode === "user" ? state.email : undefined}>
      {children}
    </AppShell>
  );
}
