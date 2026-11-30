"use client";

import type { ReactNode } from "react";
import { LoaderCircle, Lock } from "lucide-react";
import { hasProAccess, startCheckoutUrl } from "@/lib/billing";
import { PRO_GATE_ENABLED } from "@/lib/config";

import { useT } from "@/lib/i18n/client";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { useSession } from "./session-provider";

/** Zeigt den Inhalt nur mit Profi-Zugang (Anzeige; geprüft wird in der Edge Function). */
export function RequirePro({ children }: { children: ReactNode }) {
  const t = useT();
  const { state } = useSession();
  if (!PRO_GATE_ENABLED || state.mode !== "user") return <>{children}</>;
  if (!state.profileLoaded) {
    return (
      <div className="flex justify-center p-10" role="status">
        <LoaderCircle aria-hidden className="size-6 animate-spin text-primary" />
      </div>
    );
  }
  if (hasProAccess(state.profile)) return <>{children}</>;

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

/** Platzhalter, während ein Werkzeug seine URL-Parameter liest. */
export function ToolLoading() {
  const t = useT();
  return (
    <div className="flex items-center gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-6" role="status">
      <LoaderCircle aria-hidden className="size-5 animate-spin text-primary" />
      <span className="text-muted">{t.app.loadingSession}</span>
    </div>
  );
}
