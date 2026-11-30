"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Download, Trash2 } from "lucide-react";
import { PRO_GATE_ENABLED } from "@/lib/config";
import { deleteAccount, exportAccountData, updateRetention } from "@/lib/data/account";
import { formatDate, lp } from "@/lib/i18n";
import { useLang, useT } from "@/lib/i18n/client";
import { getSupabase } from "@/lib/supabase/client";
import type { ConsentEvent } from "@/lib/supabase/types";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Input, Segmented } from "@/components/ui/form";
import { useSession } from "./session-provider";

type Days = 30 | 90 | 365;

function RetentionForm({ userId, current, onSaved }: { userId: string | null; current: Days; onSaved: () => void }) {
  const t = useT();
  const D = t.app.datenschutz;
  const [value, setValue] = useState<Days>(current);
  const [pending, startTransition] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <div className="space-y-3">
      <Segmented<Days>
        name="retention"
        legend={D.retentionTitle}
        value={value}
        onChange={setValue}
        options={([30, 90, 365] as const).map((d) => ({ value: d, label: D.retentionOptions[d] }))}
      />
      <Button
        disabled={!userId || pending || value === current}
        onClick={() =>
          startTransition(async () => {
            if (!userId) return;
            const res = await updateRetention(userId, value, t);
            setMsg(res.ok ? { ok: true, text: D.retentionSaved } : { ok: false, text: res.error });
            if (res.ok) onSaved();
          })
        }
      >
        {pending ? t.common.loading : D.retentionSave}
      </Button>
      {msg ? (
        <p role="status" className={msg.ok ? "text-sm text-primary" : "text-sm text-danger"}>
          {msg.text}
        </p>
      ) : null}
    </div>
  );
}

function ExportButton({ disabled }: { disabled: boolean }) {
  const t = useT();
  const D = t.app.datenschutz;
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="space-y-2">
      <Button
        variant="secondary"
        disabled={disabled || pending}
        onClick={() =>
          startTransition(async () => {
            const res = await exportAccountData(t);
            if (!res.ok) {
              setError(res.error);
              return;
            }
            setError(null);
            const url = URL.createObjectURL(res.data);
            const a = document.createElement("a");
            a.href = url;
            a.download = `motorika-export-${new Date().toISOString().slice(0, 10)}.json`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            window.setTimeout(() => URL.revokeObjectURL(url), 1000);
          })
        }
      >
        <Download aria-hidden className="size-4" />
        {pending ? t.common.loading : D.exportButton}
      </Button>
      {error ? <Alert tone="error">{error}</Alert> : null}
    </div>
  );
}

function DeleteAccountForm({ disabled }: { disabled: boolean }) {
  const t = useT();
  const lang = useLang();
  const D = t.app.datenschutz;
  const router = useRouter();
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const matches = confirm.trim() === D.deleteWord;

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!matches) {
          setError(D.deleteMismatch);
          return;
        }
        startTransition(async () => {
          const res = await deleteAccount(t);
          if (!res.ok) setError(res.error);
          else router.replace(lp(lang, "/konto-geloescht/"));
        });
      }}
    >
      <label htmlFor="delete-confirm" className="block text-sm font-semibold">
        {D.deleteConfirmLabel(D.deleteWord)}
      </label>
      <Input
        id="delete-confirm"
        value={confirm}
        autoComplete="off"
        onChange={(e) => setConfirm(e.target.value)}
        className="max-w-xs"
        disabled={disabled}
      />
      {error ? (
        <Alert tone="error" role="alert">
          {error}
        </Alert>
      ) : null}
      <Button type="submit" variant="danger" disabled={disabled || pending || !matches}>
        <Trash2 aria-hidden className="size-4" />
        {pending ? t.common.loading : D.deleteButton}
      </Button>
    </form>
  );
}

function Consents({ userId }: { userId: string | null }) {
  const lang = useLang();
  const t = useT();
  const D = t.app.datenschutz;
  const [data, setData] = useState<{ userId: string; list: ConsentEvent[] } | null>(null);
  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase || !userId) return;
    let active = true;
    supabase
      .from("consent_events")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data: rows }) => {
        if (active) setData({ userId, list: (rows ?? []) as ConsentEvent[] });
      });
    return () => {
      active = false;
    };
  }, [userId]);

  const list = data && data.userId === userId ? data.list : [];
  return list.length ? (
    <ul className="mt-3 divide-y divide-line text-sm">
      {list.map((c) => (
        <li key={c.id} className="flex flex-wrap justify-between gap-2 py-2.5">
          <span>
            {D.consentKinds[c.kind] ?? c.kind}{" "}
            <span className="text-muted">
              ({D.version} {c.version})
            </span>
          </span>
          <time dateTime={c.created_at} className="text-muted">
            {formatDate(c.created_at, lang)}
          </time>
        </li>
      ))}
    </ul>
  ) : (
    <p className="mt-2 text-sm text-muted">{D.consentsEmpty}</p>
  );
}

export function PrivacyCenter() {
  const t = useT();
  const lang = useLang();
  const D = t.app.datenschutz;
  const { state, refreshProfile } = useSession();
  const isUser = state.mode === "user";
  const userId = isUser ? state.userId : null;
  const profile = isUser ? state.profile : null;
  const retention: Days = profile?.retention_days ?? 365;

  return (
    <div className="space-y-5">
      {state.mode === "demo" ? <Alert tone="warning">{D.demoDisabled}</Alert> : null}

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
              <dd className="font-semibold">{D.providerValue}</dd>
            </div>
            <div>
              <dt className="text-muted">{D.planLabel}</dt>
              <dd className="font-semibold">
                {PRO_GATE_ENABLED ? (D.plans[profile?.plan ?? "free"] ?? profile?.plan) : D.testPhase}
              </dd>
            </div>
          </dl>
          <Link
            href={lp(lang, "/datenschutz/")}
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
            <RetentionForm key={`${userId}-${retention}`} userId={userId} current={retention} onSaved={refreshProfile} />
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
          <Consents userId={userId} />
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
  );
}
