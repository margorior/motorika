"use client";

import { useTransition } from "react";
import { Bookmark, BookmarkCheck, Trash2 } from "lucide-react";
import { deleteGeneration, setTemplate } from "@/lib/data/account";

import { useT } from "@/lib/i18n/client";
import { Button } from "@/components/ui/button";

export function GenerationActions({
  id,
  isTemplate,
  onChanged,
  onDeleted,
}: {
  id: string;
  isTemplate: boolean;
  onChanged: () => void;
  onDeleted: () => void;
}) {
  const t = useT();
  const V = t.app.verlauf;
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant="secondary"
        size="sm"
        disabled={pending}
        aria-pressed={isTemplate}
        onClick={() =>
          startTransition(async () => {
            await setTemplate(id, !isTemplate, t);
            onChanged();
          })
        }
      >
        {isTemplate ? (
          <BookmarkCheck aria-hidden className="size-4 text-primary" />
        ) : (
          <Bookmark aria-hidden className="size-4" />
        )}
        {isTemplate ? V.unmarkTemplate : V.markTemplate}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        disabled={pending}
        className="text-danger hover:bg-danger-soft hover:text-danger"
        onClick={() => {
          if (!window.confirm(V.deleteConfirm)) return;
          startTransition(async () => {
            const res = await deleteGeneration(id, t);
            if (res.ok) onDeleted();
          });
        }}
      >
        <Trash2 aria-hidden className="size-4" />
        {t.common.delete}
      </Button>
    </div>
  );
}
