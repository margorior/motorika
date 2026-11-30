import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Tone = "primary" | "accent" | "accentSolid" | "neutral" | "outline" | "onDark";

const tones: Record<Tone, string> = {
  primary: "bg-primary-soft text-primary-hover",
  accent: "bg-accent-soft text-[#6b4a00]",
  accentSolid: "bg-accent text-accent-ink",
  neutral: "bg-bg text-muted border border-line",
  outline: "bg-surface text-ink border border-line",
  onDark: "bg-white/15 text-white",
};

export function Badge({
  tone = "neutral",
  className,
  ...props
}: ComponentProps<"span"> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
