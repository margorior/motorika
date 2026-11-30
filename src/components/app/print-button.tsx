"use client";

import { Printer } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import { Button, type ButtonVariant } from "@/components/ui/button";

export function PrintButton({ variant = "secondary", label }: { variant?: ButtonVariant; label?: string }) {
  const t = useT();
  return (
    <Button variant={variant} onClick={() => window.print()}>
      <Printer aria-hidden className="size-4" />
      {label ?? t.common.print}
    </Button>
  );
}
