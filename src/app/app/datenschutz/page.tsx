import type { Metadata } from "next";
import Link from "next/link";
import { Check, ShieldCheck } from "lucide-react";
import { DeleteAccountForm, ExportButton, RetentionForm } from "@/components/app/privacy-controls";
import { Card, CardBody } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { getAppContext } from "@/lib/auth";
import { aiProvider, proGateEnabled } from "@/lib/env";
import { formatDate, t } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";
import type { ConsentEvent } from "@/lib/supabase/types";

export const metadata: Metadata = { title: t.app.datenschutz.title };

const D = t.app.datenschutz;

export default async function DatenschutzCenterPage() {
  const ctx = await getAppContext();
  const isUser = ctx.mode === "user";

  let consents: ConsentEvent[] = [];
  if (isUser) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("consent_events")
      .select("*")
      .order("created_at", { ascending: false });
    consents = (data ?? []) as ConsentEvent[];
  }
  const profile = isUser ? ctx.profile : null;

  return (
    <>
      <PageHeader icon={<ShieldCheck aria-hidden className="size-5" />} title={D.title} text={D.text} />

      <div className="space-y-5">
        <Card>
          <CardBody>
            <h2 className="text-lg font-bold">{D.whereTitle}</h2>
            <ul className="mt-3 space-y-2.5">
              {D.whereItems.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed">
                  <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
            <dl className="mt-5 grid gap-3 rounded-xl bg-bg p-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted">{D.providerLabel}</dt>
                <dd className="font-semibold">
                  {aiProvider() === "bedrock" ? D.providerBedrock : D.providerAnthropic}
                </dd>
              </div>
              <div>
                <dt className="text-muted">{D.planLabel}</dt>
                <dd className="font-semibold">
                  {proGateEnabled() ? (D.plans[profile?.plan ?? "free"] ?? profile?.plan) : D.testPhase}
                </dd>
              </div>
            </dl>
            <Link
              href="/datenschutz"
              className="mt-4 inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4"
            >
              {t.nav.datenschutz}
            </Link>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="space-y-2">
            <h2 className="text-lg font-bold">{D.retentionTitle}</h2>
            <p className="text-sm text-muted">{D.retentionText}</p>
            <div className="pt-2">
              <RetentionForm current={profile?.retention_days ?? 365} disabled={!isUser} />
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="space-y-3">
            <h2 className="text-lg font-bold">{D.exportTitle}</h2>
            <p className="text-sm text-muted">{D.exportText}</p>
            <ExportButton disabled={!isUser} />
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <h2 className="text-lg font-bold">{D.consentsTitle}</h2>
            {consents.length ? (
              <ul className="mt-3 divide-y divide-line text-sm">
                {consents.map((c) => (
                  <li key={c.id} className="flex flex-wrap justify-between gap-2 py-2.5">
                    <span>
                      {D.consentKinds[c.kind] ?? c.kind}{" "}
                      <span className="text-muted">({D.version} {c.version})</span>
                    </span>
                    <time dateTime={c.created_at} className="text-muted">
                      {formatDate(c.created_at)}
                    </time>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted">{D.consentsEmpty}</p>
            )}
          </CardBody>
        </Card>

        <Card className="border-[#f5c2bd]">
          <CardBody className="space-y-3">
            <h2 className="text-lg font-bold text-danger">{D.deleteTitle}</h2>
            <p className="text-sm text-muted">{D.deleteText}</p>
            <DeleteAccountForm disabled={!isUser} />
          </CardBody>
        </Card>
      </div>
    </>
  );
}
