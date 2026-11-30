"use client";

import { Printer } from "lucide-react";
import { t } from "@/lib/i18n";
import { Button, type ButtonVariant } from "@/components/ui/button";

export function PrintButton({
  variant = "secondary",
  label = t.common.print,
}: {
  variant?: ButtonVariant;
  label?: string;
}) {
  return (
    <Button variant={variant} onClick={() => window.print()}>
      <Printer aria-hidden className="size-4" />
      {label}
    </Button>
  );
}
