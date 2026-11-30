import { cn } from "@/lib/cn";

// Kleine dekorative Koralle-Punkte wie in den Entwürfen (rein visuell, aria-hidden).
const PRESETS = {
  header: [
    { top: "-14px", right: "16%", size: 9 },
    { top: "2px", right: "4%", size: 6 },
    { top: "-22px", right: "8%", size: 12 },
  ],
  hero: [
    { top: "8%", left: "78%", size: 16 },
    { top: "22%", left: "92%", size: 8 },
    { top: "14%", left: "12%", size: 7 },
    { top: "70%", left: "6%", size: 10 },
  ],
  center: [
    { top: "18%", left: "70%", size: 14 },
    { top: "30%", left: "18%", size: 8 },
    { top: "44%", left: "78%", size: 11 },
  ],
} as const;

export function SoftDots({ variant, className }: { variant: keyof typeof PRESETS; className?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute inset-0 no-print", className)}>
      {PRESETS[variant].map(({ size, ...pos }, i) => (
        <span key={i} className="absolute rounded-full bg-coral" style={{ ...pos, width: size, height: size }} />
      ))}
    </span>
  );
}
