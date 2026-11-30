"use client";

import { useState, useTransition } from "react";
import { Download, Trash2 } from "lucide-react";
import { deleteAccount, updateRetention } from "@/app/app/actions";
import { t } from "@/lib/i18n";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input, Segmented } from "@/components/ui/form";

const D = t.app.datenschutz;

export function RetentionForm({ current, disabled }: { current: 30 | 90 | 365; disabled?: boolean }) {
  const [value, setValue] = useState<30 | 90 | 365>(current);
  const [pending, startTransition] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  return (
    <div className="space-y-3">
      <Segmented<30 | 90 | 365>
        name="retention"
        legend={D.retentionTitle}
        value={value}
        onChange={setValue}
        options={([30, 90, 365] as const).map((d) => ({ value: d, label: D.retentionOptions[d] }))}
      />
      <Button
        disabled={disabled || pending || value === current}
        onClick={() =>
          startTransition(async () => {
            const res = await updateRetention(value);
            setMsg(res.ok ? { ok: true, text: res.message ?? D.retentionSaved } : { ok: false, text: res.error });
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

export function ExportButton({ disabled }: { disabled?: boolean }) {
  if (disabled) {
    return (
      <Button variant="secondary" disabled>
        <Download aria-hidden className="size-4" />
        {D.exportButton}
      </Button>
    );
  }
  return (
    <a
      href="/api/export"
      download
      className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong bg-surface px-5 text-[0.95rem] font-semibold hover:border-primary hover:text-primary"
    >
      <Download aria-hidden className="size-4" />
      {D.exportButton}
    </a>
  );
}

export function DeleteAccountForm({ disabled }: { disabled?: boolean }) {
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
          const res = await deleteAccount(confirm);
          if (res && !res.ok) setError(res.error);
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
