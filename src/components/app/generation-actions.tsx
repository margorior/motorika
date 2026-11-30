"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, BookmarkCheck, Trash2 } from "lucide-react";
import { deleteGeneration, setTemplate } from "@/app/app/actions";
import { t } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

const V = t.app.verlauf;

export function GenerationActions({
  id,
  isTemplate,
  redirectAfterDelete,
}: {
  id: string;
  isTemplate: boolean;
  redirectAfterDelete?: string;
}) {
  const router = useRouter();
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
            await setTemplate(id, !isTemplate);
            router.refresh();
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
            await deleteGeneration(id);
            if (redirectAfterDelete) router.push(redirectAfterDelete);
            else router.refresh();
          });
        }}
      >
        <Trash2 aria-hidden className="size-4" />
        {t.common.delete}
      </Button>
    </div>
  );
}
