import type { ReactNode } from "react";
import { Lock } from "lucide-react";
import { getAppContext } from "@/lib/auth";
import { hasProAccess, startCheckoutUrl } from "@/lib/billing";
import { t } from "@/lib/i18n";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";

/** Zeigt den Inhalt nur mit Profi-Zugang (PRO_GATE_ENABLED + profiles.plan). */
export async function RequirePro({ children }: { children: ReactNode }) {
  const ctx = await getAppContext();
  if (ctx.mode !== "user" || hasProAccess(ctx.profile)) return <>{children}</>;

  const checkout = startCheckoutUrl();
  return (
    <Card className="mx-auto mt-6 max-w-xl text-center">
      <CardBody className="py-10">
        <span className="mx-auto grid size-12 place-items-center rounded-xl bg-accent-soft">
          <Lock aria-hidden className="size-6" />
        </span>
        <h1 className="mt-4 text-2xl font-bold">{t.app.proGateTitle}</h1>
        <p className="mt-2 text-muted">{t.app.proGateText}</p>
        <div className="mt-6">
          {checkout ? (
            <ButtonLink href={checkout} size="lg">
              {t.app.proGateCta}
            </ButtonLink>
          ) : (
            <p className="text-sm font-medium text-muted">{t.app.proGateSoon}</p>
          )}
        </div>
      </CardBody>
    </Card>
  );
}
