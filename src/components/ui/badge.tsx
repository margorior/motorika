import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Tone = "primary" | "accent" | "accentSolid" | "neutral" | "outline" | "onDark";

// Runde Chips: weich gefüllt (Koralle hell + dunkle Koralle) oder weiß mit Schatten.
const tones: Record<Tone, string> = {
  primary: "bg-primary-soft text-primary",
  accent: "bg-primary-soft text-primary",
  accentSolid: "bg-coral text-ink",
  neutral: "bg-fill text-subtle",
  outline: "bg-surface text-subtle shadow-chip",
  onDark: "bg-white/20 text-white",
};

export function Badge({
  tone = "neutral",
  className,
  ...props
}: ComponentProps<"span"> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
