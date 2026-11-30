import type { Metadata } from "next";
import { RequirePro } from "@/components/app/pro-gate";
import { ChildList } from "@/components/app/profile/child-list";
import { DashboardGreeting } from "@/components/app/recent-generations";
import { getDictionary, langFromParams, type LangPageProps } from "@/lib/i18n";

export async function generateMetadata({ params }: LangPageProps): Promise<Metadata> {
  const t = getDictionary(await langFromParams(params));
  return { title: t.app.nav.dashboard };
}

// Startseite des Profi-Bereichs: die Liste der Kinder. Jedes Kind hat eine
// eigene Seite (/app/profil/?id=…) mit allen Werkzeugen in Reitern.
export default function DashboardPage() {
  return (
    <RequirePro>
      <div className="space-y-1">
        <DashboardGreeting />
        <ChildList />
      </div>
    </RequirePro>
  );
}
