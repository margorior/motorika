import type { Metadata } from "next";
import { AppGate } from "@/components/app/app-gate";
import { SessionProvider } from "@/components/app/session-provider";
import { getDictionary, langFromParams, type LangPageProps } from "@/lib/i18n";

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const t = getDictionary(await langFromParams(params));
  return {
    title: { default: t.app.areaName, template: `%s · ${t.brand.name}` },
    robots: { index: false, follow: false },
  };
}

// Statische Hülle: Sitzung, Zugang und Daten werden im Browser geladen
// (Supabase + RLS). Ohne Supabase-Konfiguration → Demo-Modus.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <AppGate>{children}</AppGate>
    </SessionProvider>
  );
}
