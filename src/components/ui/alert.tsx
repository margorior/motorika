import type { ReactNode } from "react";
import { CircleAlert, CircleCheck, Info, ShieldCheck, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";

type Tone = "info" | "warning" | "error" | "success" | "privacy";

// Hinweise als weiche Flächen ohne Rahmen (Design „Soft“).
const styles: Record<Tone, string> = {
  info: "bg-surface text-body shadow-soft",
  privacy: "bg-primary-soft text-body",
  warning: "bg-warn-soft text-ink",
  error: "bg-danger-soft text-[#7a1a12]",
  success: "bg-primary-soft text-body",
};

const icons: Record<Tone, ReactNode> = {
  info: <Info aria-hidden className="mt-0.5 size-5 shrink-0 text-coral" />,
  privacy: <ShieldCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />,
  warning: <TriangleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-warn-ink" />,
  error: <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-danger" />,
  success: <CircleCheck aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />,
};

export function Alert({
  tone = "info",
  title,
  children,
  className,
  role,
}: {
  tone?: Tone;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
  role?: "alert" | "status";
}) {
  return (
    <div
      role={role}
      className={cn("flex gap-3 rounded-2xl px-4 py-3.5 text-sm", styles[tone], className)}
    >
      {icons[tone]}
      <div className="min-w-0 space-y-1 leading-relaxed">
        {title ? <p className={cn("font-extrabold", tone === "privacy" && "text-primary")}>{title}</p> : null}
        {children ? <div>{children}</div> : null}
      </div>
    </div>
  );
}
